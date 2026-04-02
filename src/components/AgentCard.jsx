import { useStore, sel } from '../stores/store';
import { STATUS_ICONS, formatDuration } from '../lib/utils';

export default function AgentCard({ agent }) {
  const selectedAgent = useStore(sel.selectedAgent);
  const setSelectedAgent = useStore((s) => s.setSelectedAgent);
  const isSelected = selectedAgent === agent.name;

  const duration = agent.startedAt
    ? formatDuration(
        (agent.completedAt ? new Date(agent.completedAt) : new Date()) -
          new Date(agent.startedAt),
      )
    : '';

  const writeCount = agent.events.filter(
    (e) => e.action === 'Write' || e.action === 'Edit',
  ).length;
  const progress = Math.min(100, Math.round((writeCount / Math.max(writeCount, 3)) * 100));

  return (
    <button
      onClick={() => setSelectedAgent(agent.name)}
      className={`w-full text-left p-2.5 rounded-lg border transition-all ${
        isSelected
          ? 'bg-accent/15 border-accent/40 ring-1 ring-accent/30'
          : agent.status === 'active'
            ? 'bg-status-active/5 border-surface-border hover:border-status-active/30'
            : agent.status === 'done'
              ? 'bg-surface-overlay border-surface-border hover:border-status-done/30'
              : 'bg-surface-overlay border-surface-border hover:border-surface-border'
      }`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium flex items-center gap-1.5">
          {STATUS_ICONS[agent.status]} {agent.displayName}
        </span>
        <span className="text-[10px] text-gray-500">{duration}</span>
      </div>

      {agent.currentTask && (
        <div className="text-[10px] text-gray-400 truncate mb-1.5">{agent.currentTask}</div>
      )}

      {agent.status === 'active' && (
        <div className="h-1 bg-surface-border rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </button>
  );
}
