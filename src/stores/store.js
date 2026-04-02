import { create } from 'zustand';
import { detectPhase, getAgentDisplayName } from '../lib/utils';

const freshPhases = () => ({
  1: { name: 'Strategy', status: 'pending', startedAt: null, completedAt: null, agents: [] },
  2: { name: 'Product', status: 'pending', startedAt: null, completedAt: null, agents: [] },
  3: { name: 'Architecture', status: 'pending', startedAt: null, completedAt: null, agents: [] },
  4: { name: 'Sprint', status: 'pending', startedAt: null, completedAt: null, agents: [] },
  5: { name: 'Build', status: 'pending', startedAt: null, completedAt: null, agents: [] },
  6: { name: 'QA/CD', status: 'pending', startedAt: null, completedAt: null, agents: [] },
  7: { name: 'GTM', status: 'pending', startedAt: null, completedAt: null, agents: [] },
});

export { freshPhases };

const freshProjectData = () => ({
  agents: {},
  logs: [],
  files: [],
  phases: freshPhases(),
  stats: { totalTokens: 0, estimatedCost: 0, filesCreated: 0 },
  sessionStart: null,
  selectedAgent: null,
  selectedPhase: null,
  selectedFile: null,
});

// Process a single event into project data, returns updated copy
function processEvent(pd, event) {
  const logs = [...pd.logs, event];
  const agents = { ...pd.agents };
  const phases = { ...pd.phases };
  const stats = { ...pd.stats };
  const agentName = event.agent || (event.tool ? 'session' : null);
  const phase = event.phase || detectPhase(agentName);

  if (agentName) {
    if (!agents[agentName]) {
      agents[agentName] = {
        name: agentName, displayName: getAgentDisplayName(agentName),
        status: 'active', phase, startedAt: event.ts, completedAt: null,
        events: [], files: [], currentTask: '',
      };
    } else {
      agents[agentName] = { ...agents[agentName] };
    }

    agents[agentName].events = [...agents[agentName].events, event];

    const action = (event.action || '').toLowerCase();
    if (action === 'write' || action === 'edit') {
      agents[agentName].currentTask = event.file || '';
      if (event.file && !agents[agentName].files.includes(event.file)) {
        agents[agentName].files = [...agents[agentName].files, event.file];
      }
    }

    if (event.event === 'SubagentStart') {
      agents[agentName].status = 'active';
      agents[agentName].startedAt = agents[agentName].startedAt || event.ts;
    }
    if (event.event === 'SubagentStop') {
      agents[agentName].status = 'done';
      agents[agentName].completedAt = event.ts;
    }

    if (phase && phases[phase]) {
      phases[phase] = { ...phases[phase] };
      if (phases[phase].status === 'pending') {
        phases[phase].status = 'active';
        phases[phase].startedAt = event.ts;
      }
      if (!phases[phase].agents.includes(agentName)) {
        phases[phase].agents = [...phases[phase].agents, agentName];
      }
      const allDone = phases[phase].agents.length > 0 &&
        phases[phase].agents.every((a) => agents[a]?.status === 'done');
      if (allDone && phases[phase].status === 'active') {
        phases[phase].status = 'done';
        phases[phase].completedAt = event.ts;
      }
    }

    stats.filesCreated = Object.values(agents).reduce((s, a) => s + a.files.length, 0);
  }

  if (event.tokens) {
    stats.totalTokens += event.tokens;
    stats.estimatedCost = stats.totalTokens * 0.00004;
  }

  const sessionStart = pd.sessionStart || event.ts;
  return { ...pd, logs, agents, phases, stats, sessionStart };
}

// Match agent-event to open projects by file paths and cwd
export function matchEventToProjects(event, openTabs) {
  const eventPaths = [
    event.file, event.tool_input?.file, event.cwd,
  ].filter(Boolean);

  if (eventPaths.length === 0) return [];

  const matches = [];
  for (const tab of openTabs) {
    const tabNorm = tab.path.replace(/\\/g, '/').toLowerCase();
    const tabName = tabNorm.split('/').pop();

    for (const ep of eventPaths) {
      const epNorm = ep.replace(/\\/g, '/').toLowerCase();
      if (epNorm.includes(tabNorm) || epNorm.includes('/' + tabName + '/')) {
        matches.push(tab.path);
        break;
      }
    }
  }

  return matches;
}

// Match file-change (relative path from PROJECT_ROOT) to open projects
export function matchFileToProjects(relativePath, openTabs) {
  const norm = relativePath.replace(/\\/g, '/').toLowerCase();
  const matches = [];

  for (const tab of openTabs) {
    const tabName = tab.path.replace(/\\/g, '/').split('/').pop().toLowerCase();

    if (norm.startsWith('projects/' + tabName + '/') ||
        norm.includes('/' + tabName + '/')) {
      matches.push(tab.path);
    } else if (tab.isRoot && !norm.startsWith('projects/')) {
      matches.push(tab.path);
    }
  }

  return matches;
}

// Selectors for active project data — use in components
export const sel = {
  agents: (s) => s.projectData[s.activeTab]?.agents ?? {},
  phases: (s) => s.projectData[s.activeTab]?.phases ?? freshPhases(),
  logs: (s) => s.projectData[s.activeTab]?.logs ?? [],
  files: (s) => s.projectData[s.activeTab]?.files ?? [],
  stats: (s) => s.projectData[s.activeTab]?.stats ?? { totalTokens: 0, estimatedCost: 0, filesCreated: 0 },
  sessionStart: (s) => s.projectData[s.activeTab]?.sessionStart ?? null,
  selectedAgent: (s) => s.projectData[s.activeTab]?.selectedAgent ?? null,
  selectedPhase: (s) => s.projectData[s.activeTab]?.selectedPhase ?? null,
  selectedFile: (s) => s.projectData[s.activeTab]?.selectedFile ?? null,
};

export const useStore = create((set, get) => ({
  project: { name: '', path: '', status: 'idle' },
  openTabs: [],
  activeTab: null,
  sidebarOpen: true,
  activeView: 'dashboard',
  currentPage: 0,
  selectedProjectForModal: null,
  socketConnected: false,
  projectData: {},

  // Batch-load project data from API (logs + files)
  loadProject: (projectPath, logs, files) => set((s) => {
    let pd = freshProjectData();
    for (const event of logs) {
      pd = processEvent(pd, event);
    }
    pd.files = files;
    return { projectData: { ...s.projectData, [projectPath]: pd } };
  }),

  // Add a single event, routed to matching open projects
  addEvent: (event) => {
    const state = get();
    const targets = matchEventToProjects(event, state.openTabs);
    if (targets.length === 0) return;

    set((s) => {
      const projectData = { ...s.projectData };
      for (const target of targets) {
        const current = projectData[target] || freshProjectData();
        projectData[target] = processEvent(current, event);
      }
      return { projectData };
    });
  },

  addFileChange: (file) => {
    const state = get();
    const targets = matchFileToProjects(file.path, state.openTabs);
    if (targets.length === 0) return;

    set((s) => {
      const projectData = { ...s.projectData };
      for (const target of targets) {
        const pd = { ...(projectData[target] || freshProjectData()) };
        const idx = pd.files.findIndex((f) => f.path === file.path);
        if (idx >= 0) {
          pd.files = [...pd.files];
          pd.files[idx] = { ...pd.files[idx], ...file };
        } else {
          pd.files = [...pd.files, file];
        }
        projectData[target] = pd;
      }
      return { projectData };
    });
  },

  removeFile: (p) => {
    const state = get();
    const targets = matchFileToProjects(p, state.openTabs);
    if (targets.length === 0) return;

    set((s) => {
      const projectData = { ...s.projectData };
      for (const target of targets) {
        const pd = { ...(projectData[target] || freshProjectData()) };
        pd.files = pd.files.filter((f) => f.path !== p);
        projectData[target] = pd;
      }
      return { projectData };
    });
  },

  setSelectedAgent: (name) => set((s) => {
    const tab = s.activeTab;
    if (!tab) return {};
    const pd = s.projectData[tab] || freshProjectData();
    return {
      projectData: { ...s.projectData, [tab]: { ...pd, selectedAgent: name, selectedFile: null } },
    };
  }),

  setSelectedPhase: (phase) => set((s) => {
    const tab = s.activeTab;
    if (!tab) return {};
    const pd = s.projectData[tab] || freshProjectData();
    return {
      projectData: { ...s.projectData, [tab]: { ...pd, selectedPhase: pd.selectedPhase === phase ? null : phase } },
    };
  }),

  setSelectedFile: (file) => set((s) => {
    const tab = s.activeTab;
    if (!tab) return {};
    const pd = s.projectData[tab] || freshProjectData();
    return {
      projectData: { ...s.projectData, [tab]: { ...pd, selectedFile: file } },
    };
  }),

  setProject: (project) => set({ project }),

  openTab: (project) => set((s) => {
    const exists = s.openTabs.find((t) => t.path === project.path);
    if (exists) return { activeTab: project.path, project: { name: project.name, path: project.path, status: 'idle' } };
    return {
      openTabs: [...s.openTabs, project],
      activeTab: project.path,
      project: { name: project.name, path: project.path, status: 'idle' },
    };
  }),

  closeTab: (projectPath) => set((s) => {
    const tabs = s.openTabs.filter((t) => t.path !== projectPath);
    const wasActive = s.activeTab === projectPath;
    const newActive = wasActive ? (tabs.length > 0 ? tabs[tabs.length - 1].path : null) : s.activeTab;
    const newProject = newActive ? tabs.find((t) => t.path === newActive) : { name: '', path: '', status: 'idle' };
    const projectData = { ...s.projectData };
    delete projectData[projectPath];
    return {
      openTabs: tabs,
      activeTab: newActive,
      project: newProject ? { name: newProject.name, path: newProject.path, status: 'idle' } : { name: '', path: '', status: 'idle' },
      projectData,
    };
  }),

  switchTab: (projectPath) => set((s) => {
    const tab = s.openTabs.find((t) => t.path === projectPath);
    if (!tab) return {};
    return { activeTab: projectPath, project: { name: tab.name, path: tab.path, status: 'idle' } };
  }),

  setSocketConnected: (connected) => set({ socketConnected: connected }),

  setPhaseStatus: (phase, status) => set((s) => {
    const tab = s.activeTab;
    if (!tab || !s.projectData[tab]) return {};
    const pd = s.projectData[tab];
    return {
      projectData: {
        ...s.projectData,
        [tab]: {
          ...pd,
          phases: {
            ...pd.phases,
            [phase]: {
              ...pd.phases[phase],
              status,
              completedAt: status === 'done' ? new Date().toISOString() : pd.phases[phase].completedAt,
            },
          },
        },
      },
    };
  }),

  reset: () => set({ projectData: {} }),
}));
