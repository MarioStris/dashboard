import { useEffect, useState, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useSocket } from './hooks/useSocket';
import { useStore } from './stores/store';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ProjectGrid from './components/ProjectGrid';
import ProjectDetailView from './components/ProjectDetailView';
import NewProjectModal from './components/NewProjectModal';

async function loadProjectData(projectPath) {
  const logs = await fetch(`/api/logs?project=${encodeURIComponent(projectPath)}`).then(r => r.json()).catch(() => []);
  const files = await fetch(`/api/files?project=${encodeURIComponent(projectPath)}`).then(r => r.json()).catch(() => []);
  useStore.getState().loadProject(projectPath, logs, files);
}

export default function App() {
  useSocket();
  const socketConnected = useStore((s) => s.socketConnected);
  const activeTab = useStore((s) => s.activeTab);
  const openTabs = useStore((s) => s.openTabs);

  const [showBanner, setShowBanner] = useState(false);
  const loadedTabs = useRef(new Set());
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [detailView, setDetailView] = useState(false);

  // Load data for any newly opened tab (all tabs stay live)
  useEffect(() => {
    for (const tab of openTabs) {
      if (!loadedTabs.current.has(tab.path)) {
        loadedTabs.current.add(tab.path);
        loadProjectData(tab.path);
      }
    }
    // Clean up closed tabs from tracking
    const openPaths = new Set(openTabs.map(t => t.path));
    for (const path of loadedTabs.current) {
      if (!openPaths.has(path)) loadedTabs.current.delete(path);
    }
  }, [openTabs]);

  useEffect(() => {
    if (!socketConnected) {
      const timer = setTimeout(() => setShowBanner(true), 2000);
      return () => clearTimeout(timer);
    } else {
      setShowBanner(false);
    }
  }, [socketConnected]);

  const handleProjectSelect = (project) => {
    useStore.getState().openTab(project);
    setDetailView(true);
  };

  const handleProjectCreated = (newProject) => {
    useStore.getState().openTab(newProject);
    setShowNewProjectModal(false);
    setDetailView(true);
  };

  return (
    <div className="h-screen flex bg-surface text-gray-200 overflow-hidden">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        onNewProject={() => setShowNewProjectModal(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar />

        {showBanner && (
          <div className="bg-status-warning/10 border-b border-status-warning/30 px-4 py-2 flex items-center gap-3 text-xs">
            <AlertCircle size={16} className="text-status-warning shrink-0" />
            <div className="flex-1">
              <span className="text-gray-300">Backend server not detected.</span>
              <span className="text-gray-500 ml-2">
                Run <code className="bg-surface-overlay px-1.5 py-0.5 rounded text-accent">npm run dev</code> to start.
              </span>
            </div>
            <button
              onClick={() => setShowBanner(false)}
              className="text-gray-500 hover:text-gray-300 transition-colors"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            {detailView && activeTab ? (
              <ProjectDetailView
                key="detail"
                onBack={() => setDetailView(false)}
              />
            ) : (
              <ProjectGrid
                key="grid"
                onNewProject={() => setShowNewProjectModal(true)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {showNewProjectModal && (
        <NewProjectModal
          onClose={() => setShowNewProjectModal(false)}
          onProjectCreated={handleProjectCreated}
        />
      )}
    </div>
  );
}
