import { useState } from 'react';
import { useStore, sel } from '../stores/store';
import { getAgentDepartment, formatDuration, STATUS_ICONS } from '../lib/utils';
import AgentLog from './AgentLog';
import AgentFiles from './AgentFiles';
import FeedbackForm from './FeedbackForm';
import FilePreview from './FilePreview';

const TABS = ['Log', 'Files', 'Feedback'];

export default function AgentDetail() {
  const selectedAgent = useStore(sel.selectedAgent);
  const selectedFile = useStore(sel.selectedFile);
  const agents = useStore(sel.agents);
  const [activeTab, setActiveTab] = useState(0);

  if (selectedFile) return <FilePreview />;

  const agent = agents[selectedAgent];

  if (!agent) {
    return (
      <div className="flex-1 flex items-center justify-center bg-surface text-gray-600">
        <div className="text-center">
          <p className="text-lg mb-1">Select an agent</p>
          <p className="text-xs">Click on an agent card to see its activity</p>
        </div>
      </div>
    );
  }

  const duration = agent.startedAt
    ? formatDuration(
        (agent.completedAt ? new Date(agent.completedAt) : new Date()) -
          new Date(agent.startedAt),
      )
    : '';

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-surface">
      {/* Header */}
      <div className="px-4 py-3 border-b border-surface-border bg-surface-raised">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">
            {agent.displayName} &mdash; {getAgentDepartment(agent.name)}
          </h2>
          <span className="text-xs flex items-center gap-1.5">
            {STATUS_ICONS[agent.status]}{' '}
            {agent.status === 'active' ? 'Working' : agent.status}
          </span>
        </div>
        <div className="flex gap-4 mt-1 text-[10px] text-gray-500">
          <span>Phase: {agent.phase}</span>
          <span>Duration: {duration}</span>
          <span>Files: {agent.files.length}</span>
          <span>Events: {agent.events.length}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-surface-border bg-surface-raised">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className={`px-4 py-2 text-xs font-medium transition-colors relative ${
              activeTab === i ? 'text-accent' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab}
            {activeTab === i && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {activeTab === 0 && <AgentLog agent={agent} />}
        {activeTab === 1 && <AgentFiles agent={agent} />}
        {activeTab === 2 && <FeedbackForm agent={agent} />}
      </div>
    </div>
  );
}
