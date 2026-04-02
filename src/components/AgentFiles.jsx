import { useStore } from '../stores/store';
import { FileText } from 'lucide-react';

export default function AgentFiles({ agent }) {
  const setSelectedFile = useStore((s) => s.setSelectedFile);

  if (agent.files.length === 0) {
    return <div className="text-gray-600 text-center text-xs py-12">No files written yet</div>;
  }

  return (
    <div className="p-3 space-y-1">
      {agent.files.map((file) => (
        <button
          key={file}
          onClick={() => setSelectedFile(file)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs hover:bg-surface-overlay transition-colors text-left group"
        >
          <FileText size={14} className="text-accent shrink-0" />
          <span className="truncate text-gray-400 group-hover:text-gray-200">{file}</span>
        </button>
      ))}
    </div>
  );
}
