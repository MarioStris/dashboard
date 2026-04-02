import { useState, useEffect } from 'react';
import { useStore, sel } from '../stores/store';
import { X, FileText } from 'lucide-react';

export default function FilePreview() {
  const selectedFile = useStore(sel.selectedFile);
  const setSelectedFile = useStore((s) => s.setSelectedFile);
  const activeProject = useStore((s) => s.activeTab);
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    setContent(null);
    const params = activeProject ? `?project=${encodeURIComponent(activeProject)}` : '';
    fetch(`/api/file/${selectedFile}${params}`)
      .then((r) => {
        if (!r.ok) throw new Error('File not found');
        return r.json();
      })
      .then((data) => {
        setContent(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [selectedFile]);

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-surface">
      <div className="flex items-center justify-between px-4 py-2 border-b border-surface-border bg-surface-raised">
        <div className="flex items-center gap-2 text-xs min-w-0">
          <FileText size={14} className="text-accent shrink-0" />
          <span className="truncate text-gray-300">{selectedFile}</span>
          {content && (
            <span className="text-gray-600 shrink-0">{content.lines} lines</span>
          )}
        </div>
        <button
          onClick={() => setSelectedFile(null)}
          className="p-1 text-gray-500 hover:text-white transition-colors"
        >
          <X size={14} />
        </button>
      </div>
      <div className="flex-1 overflow-auto p-4">
        {loading && <div className="text-xs text-gray-500 py-8 text-center">Loading...</div>}
        {error && <div className="text-xs text-status-error py-8 text-center">{error}</div>}
        {content && (
          <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
            {content.content}
          </pre>
        )}
      </div>
    </div>
  );
}
