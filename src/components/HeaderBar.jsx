import { useState, useEffect } from 'react';
import { Diamond, Circle } from 'lucide-react';
import { useStore } from '../stores/store';
import { formatDuration, formatCost } from '../lib/utils';
import ProjectTabs from './ProjectTabs';

export default function HeaderBar() {
  const socketConnected = useStore((s) => s.socketConnected);
  const stats = useStore((s) => s.stats);
  const sessionStart = useStore((s) => s.sessionStart);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!sessionStart) {
      setElapsed(0);
      return;
    }
    const id = setInterval(() => {
      setElapsed(Date.now() - new Date(sessionStart).getTime());
    }, 1000);
    return () => clearInterval(id);
  }, [sessionStart]);

  const statusColor = socketConnected ? 'text-status-done' : 'text-status-error';
  const statusLabel = socketConnected ? 'Connected' : 'Disconnected';

  return (
    <>
      <header className="h-12 flex items-center justify-between px-4 bg-surface-raised border-b border-surface-border shrink-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Diamond className="text-accent shrink-0" size={20} />
          <span className="font-semibold text-sm tracking-tight shrink-0">Agent Hub</span>
          <div className="h-5 w-px bg-surface-border shrink-0" />
          <ProjectTabs />
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-400">
          <span
            className={`flex items-center gap-1.5 ${statusColor}`}
            title={socketConnected ? 'Backend server connected' : 'Backend server not running. Start with: npm run dev'}
          >
            <Circle size={8} fill="currentColor" />
            {statusLabel}
          </span>
          {sessionStart && <span>⏱ {formatDuration(elapsed)}</span>}
          <span>{(stats.totalTokens / 1000).toFixed(1)}K tokens</span>
          <span className="font-medium text-gray-300">{formatCost(stats.totalTokens)}</span>
        </div>
      </header>
    </>
  );
}
