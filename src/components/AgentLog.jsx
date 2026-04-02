import { useEffect, useRef } from 'react';
import { formatTime } from '../lib/utils';
import { FileText, Pencil, Eye, Terminal, MessageSquare } from 'lucide-react';

const ICONS = {
  Write: FileText,
  Edit: Pencil,
  Read: Eye,
  Bash: Terminal,
};

const ACTION_COLORS = {
  Write: 'text-status-done',
  Edit: 'text-status-warning',
  Read: 'text-accent',
  Bash: 'text-gray-400',
};

export default function AgentLog({ agent }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agent.events.length]);

  if (agent.events.length === 0) {
    return <div className="text-gray-600 text-center text-xs py-12">No events yet</div>;
  }

  return (
    <div className="p-3 space-y-0.5 font-mono text-xs">
      {agent.events.map((event, i) => {
        const Icon = ICONS[event.action] || MessageSquare;
        return (
          <div
            key={i}
            className="flex items-start gap-2 py-1 px-2 rounded hover:bg-surface-overlay"
          >
            <span className="text-gray-600 shrink-0 w-16">{formatTime(event.ts)}</span>
            <Icon size={12} className="text-gray-500 mt-0.5 shrink-0" />
            <span className={`shrink-0 w-10 ${ACTION_COLORS[event.action] || 'text-gray-500'}`}>
              {event.action || event.event}
            </span>
            <span className="text-gray-300 truncate">{event.file || event.tool || ''}</span>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
