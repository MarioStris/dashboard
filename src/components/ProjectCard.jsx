import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Folder, FolderOpen, Clock, FileText, Users, ChevronRight,
  ChevronDown, Activity, Eye, MoreHorizontal, ExternalLink,
} from 'lucide-react';
import { useStore } from '../stores/store';
import { STATUS_ICONS, PHASE_NAMES, formatDuration, formatTime, getAgentDisplayName } from '../lib/utils';

export default function ProjectCard({ project, index, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const [activeSection, setActiveSection] = useState('agents');
  const openTabs = useStore((s) => s.openTabs);
  const activeTab = useStore((s) => s.activeTab);
  const isOpen = openTabs.some((t) => t.path === project.path);

  // Read per-project data (live for all loaded projects, not just active tab)
  const pd = useStore((s) => s.projectData[project.path]);
  const isActive = activeTab === project.path;
  const hasData = !!pd;

  const projectAgents = pd ? Object.values(pd.agents) : [];
  const projectPhases = pd?.phases ?? {};
  const projectFiles = pd?.files ?? [];
  const recentLogs = pd ? pd.logs.slice(-5).reverse() : [];

  const activeAgents = projectAgents.filter((a) => a.status === 'active').length;
  const doneAgents = projectAgents.filter((a) => a.status === 'done').length;
  const totalAgents = projectAgents.length;

  const completedPhases = Object.values(projectPhases).filter((p) => p.status === 'done').length;
  const activePhaseNum = Object.entries(projectPhases).find(([, p]) => p.status === 'active')?.[0];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20, delay: index * 0.05 }}
      whileHover={{ y: -2 }}
      className="bg-surface-raised rounded-2xl border border-surface-border overflow-hidden flex flex-col h-full shadow-lg hover:shadow-xl hover:border-accent/20 transition-shadow"
    >
      {/* Card Header */}
      <div className="p-4 pb-3 border-b border-surface-border/50">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`p-2 rounded-xl ${isActive ? 'bg-accent/15' : hasData ? 'bg-status-done/10' : 'bg-surface-overlay'}`}>
              {isActive ? (
                <FolderOpen size={18} className="text-accent" />
              ) : hasData ? (
                <FolderOpen size={18} className="text-status-done" />
              ) : (
                <Folder size={18} className="text-gray-500" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate">{project.name}</h3>
              {project.lastActivity && (
                <p className="text-[10px] text-gray-500 mt-0.5 flex items-center gap-1">
                  <Clock size={10} />
                  {new Date(project.lastActivity).toLocaleDateString('hr-HR')}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {hasData && activeAgents > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-2 h-2 rounded-full bg-accent animate-pulse"
              />
            )}
            {hasData && activeAgents === 0 && totalAgents > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-2 h-2 rounded-full bg-status-done"
              />
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onSelect(project); }}
              className="p-1.5 rounded-lg text-gray-500 hover:text-accent hover:bg-accent/10 transition-all"
              title="Open project"
            >
              <ExternalLink size={14} />
            </button>
          </div>
        </div>

        {/* Phase progress bar — show for any project with loaded data */}
        {hasData && (
          <div className="mt-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-gray-500 font-medium">
                {activePhaseNum ? `Phase ${activePhaseNum}: ${PHASE_NAMES[activePhaseNum]}` : 'Idle'}
              </span>
              <span className="text-[10px] text-gray-600">{completedPhases}/7</span>
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5, 6, 7].map((num) => {
                const phase = projectPhases[num];
                return (
                  <motion.div
                    key={num}
                    className={`h-1.5 flex-1 rounded-full ${
                      phase?.status === 'done'
                        ? 'bg-status-done'
                        : phase?.status === 'active'
                          ? 'bg-accent'
                          : 'bg-surface-overlay'
                    }`}
                    initial={false}
                    animate={{
                      opacity: phase?.status === 'active' ? [0.5, 1, 0.5] : 1,
                    }}
                    transition={
                      phase?.status === 'active'
                        ? { duration: 1.5, repeat: Infinity }
                        : {}
                    }
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 divide-x divide-surface-border/50 border-b border-surface-border/50">
        <Stat icon={Users} label="Agents" value={hasData ? `${activeAgents}/${totalAgents}` : '-'} active={activeAgents > 0} />
        <Stat icon={FileText} label="Files" value={hasData ? projectFiles.length : '-'} />
        <Stat icon={Activity} label="Events" value={hasData ? pd.logs.length : '-'} />
      </div>

      {/* Card Body — expandable sections */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {hasData && totalAgents > 0 ? (
          <>
            {/* Section tabs */}
            <div className="flex border-b border-surface-border/50 bg-surface/50">
              {['agents', 'activity', 'files'].map((section) => (
                <button
                  key={section}
                  onClick={() => setActiveSection(section)}
                  className={`flex-1 py-2 text-[10px] font-semibold uppercase tracking-wider transition-colors relative ${
                    activeSection === section
                      ? 'text-accent'
                      : 'text-gray-600 hover:text-gray-400'
                  }`}
                >
                  {section}
                  {activeSection === section && (
                    <motion.div
                      layoutId={`tab-${project.path}`}
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-accent rounded-full"
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Section content */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              <AnimatePresence mode="wait">
                {activeSection === 'agents' && (
                  <motion.div
                    key="agents"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-1.5"
                  >
                    {projectAgents.map((agent) => (
                      <AgentRow key={agent.name} agent={agent} />
                    ))}
                  </motion.div>
                )}

                {activeSection === 'activity' && (
                  <motion.div
                    key="activity"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-1"
                  >
                    {recentLogs.map((log, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] py-1 px-2 rounded-lg hover:bg-surface-overlay/50">
                        <span className="text-gray-600 shrink-0 w-12 font-mono">{formatTime(log.ts)}</span>
                        <span className="text-gray-500 shrink-0 w-10">{log.action || log.event}</span>
                        <span className="text-gray-400 truncate">{log.file || log.tool || ''}</span>
                      </div>
                    ))}
                    {recentLogs.length === 0 && (
                      <p className="text-xs text-gray-600 text-center py-4">No recent activity</p>
                    )}
                  </motion.div>
                )}

                {activeSection === 'files' && (
                  <motion.div
                    key="files"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-0.5"
                  >
                    {projectFiles.slice(0, 15).map((file) => (
                      <div key={file.path} className="flex items-center gap-2 text-[11px] py-1 px-2 rounded-lg hover:bg-surface-overlay/50">
                        <FileText size={11} className="text-gray-600 shrink-0" />
                        <span className="text-gray-400 truncate">{file.path}</span>
                      </div>
                    ))}
                    {projectFiles.length > 15 && (
                      <p className="text-[10px] text-gray-600 text-center py-1">
                        +{projectFiles.length - 15} more files
                      </p>
                    )}
                    {projectFiles.length === 0 && (
                      <p className="text-xs text-gray-600 text-center py-4">No files yet</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-center">
              <Eye size={20} className="text-gray-700 mx-auto mb-2" />
              <p className="text-[11px] text-gray-600">
                {hasData ? 'Waiting for agent activity...' : 'Click to monitor this project'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="px-4 py-2.5 border-t border-surface-border/50 bg-surface/30">
        <button
          onClick={() => onSelect(project)}
          className={`w-full py-1.5 rounded-lg text-xs font-medium transition-all ${
            isActive
              ? 'bg-accent/10 text-accent hover:bg-accent/20'
              : hasData
                ? 'bg-status-done/10 text-status-done hover:bg-status-done/20'
                : 'bg-surface-overlay text-gray-400 hover:text-gray-200 hover:bg-surface-border'
          }`}
        >
          {isActive ? 'Viewing Live' : hasData ? 'Live — Open' : 'Open Project'}
        </button>
      </div>
    </motion.div>
  );
}

function Stat({ icon: Icon, label, value, active }) {
  return (
    <div className="py-2.5 px-3 text-center">
      <div className="flex items-center justify-center gap-1.5 mb-0.5">
        <Icon size={11} className={active ? 'text-accent' : 'text-gray-600'} />
        <span className={`text-sm font-bold ${active ? 'text-accent' : 'text-gray-300'}`}>{value}</span>
      </div>
      <span className="text-[9px] text-gray-600 uppercase tracking-wider font-medium">{label}</span>
    </div>
  );
}

function AgentRow({ agent }) {
  const duration = agent.startedAt
    ? formatDuration(
        (agent.completedAt ? new Date(agent.completedAt) : new Date()) -
          new Date(agent.startedAt),
      )
    : '';

  return (
    <motion.div
      initial={{ opacity: 0, x: -5 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg ${
        agent.status === 'active'
          ? 'bg-accent/5 border border-accent/10'
          : agent.status === 'done'
            ? 'bg-status-done/5 border border-transparent'
            : 'border border-transparent'
      }`}
    >
      <span className="text-xs">{STATUS_ICONS[agent.status]}</span>
      <span className="text-[11px] font-medium text-gray-300 flex-1 truncate">
        {agent.displayName}
      </span>
      <span className="text-[10px] text-gray-600">{duration}</span>
      {agent.status === 'active' && agent.currentTask && (
        <span className="text-[9px] text-gray-500 truncate max-w-[80px]">
          {agent.currentTask.split('/').pop()}
        </span>
      )}
    </motion.div>
  );
}
