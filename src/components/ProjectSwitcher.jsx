import { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../stores/store';

export default function ProjectSwitcher() {
  const project = useStore((s) => s.project);
  const setProject = useStore((s) => s.setProject);
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const ref = useRef(null);

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-surface-overlay hover:bg-surface-border rounded transition-colors"
      >
        <span className="max-w-[140px] truncate">{project.name || 'Select project'}</span>
        <ChevronDown size={12} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-60 bg-surface-overlay border border-surface-border rounded-md shadow-xl z-50 py-1 max-h-64 overflow-y-auto">
          {projects.length === 0 && (
            <div className="px-3 py-2 text-xs text-gray-600">No projects found</div>
          )}
          {projects.map((p) => (
            <button
              key={p.path}
              onClick={() => {
                setProject({ name: p.name, path: p.path, status: 'idle' });
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-1.5 text-xs hover:bg-surface-border transition-colors ${
                project.path === p.path ? 'text-accent' : 'text-gray-300'
              }`}
            >
              <div className="font-medium">{p.name}</div>
              {p.lastActivity && (
                <div className="text-[10px] text-gray-600">
                  Last: {new Date(p.lastActivity).toLocaleDateString('hr-HR')}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
