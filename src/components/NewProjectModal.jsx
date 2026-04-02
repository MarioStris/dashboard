import { useState } from 'react';
import { X } from 'lucide-react';

export default function NewProjectModal({ onClose, onProjectCreated }) {
  const [name, setName] = useState('');
  const [dir, setDir] = useState('~/projects/');
  const [desc, setDesc] = useState('');
  const [copyTemplate, setCopyTemplate] = useState(true);
  const [autoStart, setAutoStart] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return;

    setIsCreating(true);
    setError('');

    try {
      const response = await fetch('/api/projects/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          dir: dir.trim(),
          description: desc.trim(),
          copyTemplate,
          autoStart,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to create project');
      }

      const newProject = await response.json();
      onProjectCreated?.(newProject);
    } catch (err) {
      setError(err.message);
      setIsCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="w-[440px] bg-surface-overlay rounded-xl border border-surface-border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-surface-border">
          <h3 className="text-sm font-semibold">New Project</h3>
          <button onClick={onClose} className="p-1 text-gray-500 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {error && (
            <div className="px-3 py-2 bg-status-error/10 border border-status-error/30 rounded-md text-xs text-status-error">
              {error}
            </div>
          )}
          <Field label="Project Name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="finance-tracker"
              disabled={isCreating}
              className="w-full bg-surface border border-surface-border rounded-md px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-accent/50 disabled:opacity-50"
            />
          </Field>
          <Field label="Directory (where to create)">
            <input
              value={dir}
              onChange={(e) => setDir(e.target.value)}
              placeholder="~/projects/"
              disabled={isCreating}
              className="w-full bg-surface border border-surface-border rounded-md px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-accent/50 disabled:opacity-50"
            />
          </Field>
          <Field label="Description (app idea)">
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              rows={3}
              placeholder="Aplikacija za praćenje osobnih financija s AI savjetnikom..."
              disabled={isCreating}
              className="w-full bg-surface border border-surface-border rounded-md px-3 py-2 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:border-accent/50 disabled:opacity-50"
            />
          </Field>
          <div className="space-y-2">
            <Checkbox checked={copyTemplate} onChange={setCopyTemplate} label="Copy agent team template" />
            <Checkbox checked={autoStart} onChange={setAutoStart} label="Start immediately after creation" />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 border-t border-surface-border">
          <button
            onClick={onClose}
            disabled={isCreating}
            className="px-4 py-1.5 text-xs text-gray-400 hover:text-white transition-colors disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim() || isCreating}
            className="px-4 py-1.5 text-xs bg-accent hover:bg-accent-hover disabled:opacity-40 rounded-md text-white transition-colors"
          >
            {isCreating ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      {children}
    </div>
  );
}

function Checkbox({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="rounded bg-surface border-surface-border accent-accent"
      />
      {label}
    </label>
  );
}
