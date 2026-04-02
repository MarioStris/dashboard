import { useState } from 'react';
import { Send } from 'lucide-react';
import { formatTime } from '../lib/utils';

export default function FeedbackForm({ agent }) {
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim() || sending) return;
    setSending(true);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent: agent.name,
          message: message.trim(),
          type: 'instruction',
        }),
      });
      setHistory((prev) => [
        ...prev,
        { ts: new Date().toISOString(), message: message.trim() },
      ]);
      setMessage('');
    } catch {
      /* ignore */
    }
    setSending(false);
  };

  return (
    <div className="p-3 flex flex-col h-full">
      {/* History */}
      <div className="flex-1 overflow-y-auto space-y-2 mb-3">
        {history.length === 0 && (
          <div className="text-gray-600 text-center text-xs py-12">
            Send instructions or feedback to {agent.displayName}
          </div>
        )}
        {history.map((item, i) => (
          <div key={i} className="bg-surface-overlay rounded-md p-2.5 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-gray-500">{formatTime(item.ts)}</span>
              <span className="text-[10px] text-status-done">Sent</span>
            </div>
            <p className="text-gray-300">{item.message}</p>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={`Send feedback to ${agent.displayName}...`}
          className="flex-1 bg-surface-overlay border border-surface-border rounded-md px-3 py-2 text-xs text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:border-accent/50"
          rows={2}
        />
        <button
          onClick={handleSend}
          disabled={sending || !message.trim()}
          className="self-end px-3 py-2 bg-accent hover:bg-accent-hover disabled:opacity-40 rounded-md text-white transition-colors"
        >
          <Send size={14} />
        </button>
      </div>
    </div>
  );
}
