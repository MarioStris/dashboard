export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export const PHASE_NAMES = {
  1: 'Strategy', 2: 'Product', 3: 'Arch.', 4: 'Sprint', 5: 'Build', 6: 'QA/CD', 7: 'GTM',
};

export const PHASE_FULL_NAMES = {
  1: 'Strategic Analysis', 2: 'Product Definition', 3: 'Technical Architecture',
  4: 'Sprint Planning', 5: 'Implementation', 6: 'QA & Deployment', 7: 'Go-to-Market',
};

const AGENT_PHASE = {
  session: 5,
  ceo: 1, cfo: 1, 'trend-researcher': 1, 'market-research': 1,
  cpo: 2, 'ux-researcher': 2,
  cto: 3, 'solution-architect': 3, 'cloud-architect': 3, 'security-architect': 3,
  'engineering-manager': 4, 'sprint-prioritizer': 4,
  'backend-architect': 5, 'frontend-developer': 5, 'mobile-app-builder': 5,
  'test-results-analyzer': 6, 'devops-automator': 6, qa: 6, devops: 6,
  cmo: 7, cso: 7, csm: 7, 'sales-enablement': 7,
};

const DISPLAY_NAMES = {
  session: 'Claude Session',
  ceo: 'CEO', cfo: 'CFO', cpo: 'CPO', cto: 'CTO', cmo: 'CMO', cso: 'Sales', csm: 'CSM',
  'trend-researcher': 'Market Research', 'market-research': 'Market Research',
  'ux-researcher': 'UX Researcher', 'solution-architect': 'Solution Arch.',
  'cloud-architect': 'Cloud Arch.', 'security-architect': 'Security Arch.',
  'engineering-manager': 'Eng. Manager', 'sprint-prioritizer': 'Sprint Planner',
  'backend-architect': 'Backend', 'frontend-developer': 'Frontend',
  'mobile-app-builder': 'Mobile', 'test-results-analyzer': 'QA',
  'devops-automator': 'DevOps', qa: 'QA', devops: 'DevOps',
  'sales-enablement': 'Sales',
};

const AGENT_DEPARTMENTS = {
  session: 'Development',
  ceo: 'C-Level', cfo: 'C-Level', cpo: 'C-Level', cto: 'C-Level', cmo: 'C-Level', cso: 'C-Level',
  'trend-researcher': 'Research', 'market-research': 'Research', 'ux-researcher': 'Design',
  'solution-architect': 'Architecture', 'cloud-architect': 'Architecture', 'security-architect': 'Architecture',
  'engineering-manager': 'Delivery', 'sprint-prioritizer': 'Delivery',
  'backend-architect': 'Engineering', 'frontend-developer': 'Engineering', 'mobile-app-builder': 'Engineering',
  'test-results-analyzer': 'Quality', 'devops-automator': 'Infrastructure',
  qa: 'Quality', devops: 'Infrastructure', csm: 'Customer Success', 'sales-enablement': 'Sales',
};

function normalize(name) {
  return (name || '').toLowerCase().replace(/[\s_]/g, '-');
}

export function detectPhase(agentName) {
  return AGENT_PHASE[normalize(agentName)] || null;
}

export function getAgentDisplayName(agentName) {
  return DISPLAY_NAMES[normalize(agentName)] || agentName || 'Unknown';
}

export function getAgentDepartment(agentName) {
  return AGENT_DEPARTMENTS[normalize(agentName)] || '';
}

export function formatDuration(ms) {
  if (!ms || ms < 0) return '0s';
  const sec = Math.floor(ms / 1000);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${s}s` : `${m}m ${String(s).padStart(2, '0')}s`;
}

export function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('hr-HR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function formatCost(tokens) {
  return `$${(tokens * 0.00004).toFixed(2)}`;
}

export const STATUS_ICONS = { active: '🔵', done: '✅', pending: '⬜', blocked: '🔴', warning: '🟡' };
