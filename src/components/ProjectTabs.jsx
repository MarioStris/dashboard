import { useState, useEffect, useRef } from 'react';
import { X, Plus, FolderOpen, Folder } from 'lucide-react';
import { useStore } from '../stores/store';
import NewProjectModal from './NewProjectModal';

export default function ProjectTabs() {
  const openTabs = useStore((s) => s.openTabs);
  const activeTab = useStore((s) => s.activeTab);
  const projectData = useStore((s) => s.projectData);
  const openTab = useStore((s) => s.openTab);
  const closeTab = useStore((s) => s.closeTab);
  const switchTab = useStore((s) => s.switchTab);

  const [showPicker, setShowPicker] = useState(false);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [projects, setProjects] = useState([]);
  const pickerRef = useRef(null);

  const loadProjects = () => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then((data) => {
        setProjects(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (showPicker) loadProjects();
  }, [showPicker]);

  const handleProjectCreated = (newProject) => {
    loadProjects();
    openTab(newProject);
    setShowNewProjectModal(false);
  };

  useEffect(() => {
    const handler = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) setShowPicker(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unopened = projects.filter((p) => !openTabs.find((t) => t.path === p.path));

  return (
    <>
      <div className="flex items-center gap-0.5 min-w-0 flex-1 overflow-x-auto scrollbar-none">
        {openTabs.map((tab) => {
          const pd = projectData[tab.path];
          const activeAgents = pd
            ? Object.values(pd.agents).filter((a) => a.status === 'active').length
            : 0;
          const totalAgents = pd ? Object.keys(pd.agents).length : 0;
          const hasActivity = totalAgents > 0;

          return (
            <div
              key={tab.path}
              onClick={() => switchTab(tab.path)}
              className={`group flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-t cursor-pointer transition-colors shrink-0 max-w-[180px] ${
                activeTab === tab.path
                  ? 'bg-surface text-gray-100 border-t-2 border-accent'
                  : 'bg-surface-overlay/50 text-gray-500 hover:text-gray-300 hover:bg-surface-overlay border-t-2 border-transparent'
              }`}
            >
              {activeTab === tab.path ? (
                <FolderOpen size={12} className="text-accent shrink-0" />
              ) : (
                <Folder size={12} className="shrink-0" />
              )}
              <span className="truncate">{tab.name}</span>
              {/* Live status indicator */}
              {activeAgents > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse shrink-0" />
              )}
              {activeAgents === 0 && hasActivity && (
                <span className="w-1.5 h-1.5 rounded-full bg-status-done shrink-0" />
              )}
              {openTabs.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.path);
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity shrink-0 ml-0.5"
                >
                  <X size={10} />
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="relative shrink-0" ref={pickerRef}>
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="flex items-center justify-center w-6 h-6 text-gray-600 hover:text-gray-300 hover:bg-surface-overlay rounded transition-colors"
          title="Open project"
        >
          <Plus size={14} />
        </button>
        {showPicker && (
          <div className="absolute top-full right-0 mt-1 w-56 bg-surface-overlay border border-surface-border rounded-md shadow-xl z-50 py-1">
            {projects.length === 0 ? (
              <div className="px-3 py-3 text-xs text-gray-500 text-center">
                Loading projects...
              </div>
            ) : (
              unopened.length > 0 && (
                <>
                  <div className="px-3 py-1.5 text-[10px] font-medium text-gray-600 uppercase tracking-wider">
                    Open existing
                  </div>
                  {unopened.map((p) => (
                    <button
                      key={p.path}
                      onClick={() => {
                        openTab(p);
                        setShowPicker(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-gray-300 hover:bg-surface-border transition-colors flex items-center gap-2"
                    >
                      <Folder size={12} className="text-gray-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{p.name}</div>
                        {p.lastActivity && (
                          <div className="text-[10px] text-gray-600">
                            {new Date(p.lastActivity).toLocaleDateString('hr-HR')}
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                  <div className="h-px bg-surface-border my-1" />
                </>
              )
            )}
            <button
              onClick={() => {
                setShowPicker(false);
                setShowNewProjectModal(true);
              }}
              className="w-full text-left px-3 py-2 text-xs text-accent hover:bg-surface-border transition-colors flex items-center gap-2 font-medium"
            >
              <Plus size={12} className="shrink-0" />
              <span>New project</span>
            </button>
          </div>
        )}
      </div>
      {showNewProjectModal && (
        <NewProjectModal
          onClose={() => setShowNewProjectModal(false)}
          onProjectCreated={handleProjectCreated}
        />
      )}
    </>
  );
}
