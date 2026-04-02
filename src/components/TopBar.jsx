import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Circle, Search, Bell, User } from 'lucide-react';
import { useStore, sel } from '../stores/store';
import { formatDuration, formatCost } from '../lib/utils';

export default function TopBar() {
  const socketConnected = useStore((s) => s.socketConnected);
  const stats = useStore(sel.stats);
  const sessionStart = useStore(sel.sessionStart);
  const agents = useStore(sel.agents);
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

  const activeAgents = Object.values(agents).filter((a) => a.status === 'active').length;

  return (
    <header className="h-14 flex items-center justify-between px-6 bg-surface-raised border-b border-surface-border shrink-0">
      {/* Left: Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <div className="flex items-center gap-2.5 bg-surface-overlay/80 border border-surface-border rounded-xl px-3.5 py-2 w-full hover:border-accent/20 transition-colors group">
          <Search size={14} className="text-gray-600 group-hover:text-gray-400 transition-colors" />
          <input
            type="text"
            placeholder="Search projects, agents..."
            className="bg-transparent text-xs text-gray-300 placeholder-gray-600 w-full focus:outline-none"
          />
          <kbd className="hidden sm:inline text-[9px] text-gray-600 bg-surface border border-surface-border rounded px-1.5 py-0.5">
            /
          </kbd>
        </div>
      </div>

      {/* Center: Stats */}
      <div className="flex items-center gap-5 text-xs text-gray-400">
        {activeAgents > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 bg-accent/10 text-accent px-3 py-1.5 rounded-lg"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span className="font-medium">{activeAgents} agent{activeAgents !== 1 ? 's' : ''} working</span>
          </motion.div>
        )}
        {sessionStart && (
          <span className="flex items-center gap-1.5">
            <Clock size={12} /> {formatDuration(elapsed)}
          </span>
        )}
        {stats.totalTokens > 0 && (
          <>
            <span>{(stats.totalTokens / 1000).toFixed(1)}K tokens</span>
            <span className="font-medium text-gray-300">{formatCost(stats.totalTokens)}</span>
          </>
        )}
      </div>

      {/* Right: Status & User */}
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-gray-500 hover:text-gray-300 transition-colors">
          <Bell size={16} />
        </button>
        <div className="flex items-center gap-2">
          <Circle
            size={8}
            fill="currentColor"
            className={socketConnected ? 'text-status-done' : 'text-status-error'}
          />
          <span className="text-[11px] text-gray-500">
            {socketConnected ? 'Live' : 'Offline'}
          </span>
        </div>
        <div className="w-8 h-8 rounded-xl bg-accent/15 flex items-center justify-center">
          <User size={14} className="text-accent" />
        </div>
      </div>
    </header>
  );
}

function Clock({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12,6 12,12 16,14" />
    </svg>
  );
}
