import { useState, useMemo } from 'react';
import { useStore, sel } from '../stores/store';
import { Search, Folder, FileText, ChevronRight, ChevronDown } from 'lucide-react';

function buildTree(files) {
  const root = { children: {} };
  for (const file of files) {
    const parts = file.path.split('/');
    let node = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (!node.children[part]) {
        node.children[part] = {
          name: part,
          path: parts.slice(0, i + 1).join('/'),
          type: i === parts.length - 1 && file.type === 'file' ? 'file' : 'dir',
          children: {},
          data: file.type === 'file' ? file : null,
        };
      }
      node = node.children[part];
    }
  }
  return root;
}

function TreeNode({ node, depth = 0 }) {
  const [open, setOpen] = useState(depth < 2);
  const setSelectedFile = useStore((s) => s.setSelectedFile);

  const children = Object.values(node.children).sort((a, b) => {
    if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  if (node.type === 'file') {
    return (
      <button
        onClick={() => setSelectedFile(node.path)}
        className="w-full flex items-center gap-1.5 py-0.5 text-[11px] hover:bg-surface-overlay rounded transition-colors text-left"
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
      >
        <FileText size={12} className="text-gray-500 shrink-0" />
        <span className="truncate text-gray-400 hover:text-gray-200">{node.name}</span>
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-1 py-0.5 text-[11px] hover:bg-surface-overlay rounded transition-colors text-left"
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
      >
        {open ? (
          <ChevronDown size={12} className="text-gray-600 shrink-0" />
        ) : (
          <ChevronRight size={12} className="text-gray-600 shrink-0" />
        )}
        <Folder size={12} className="text-accent/70 shrink-0" />
        <span className="text-gray-300 truncate">{node.name}</span>
      </button>
      {open &&
        children.map((child) => (
          <TreeNode key={child.path} node={child} depth={depth + 1} />
        ))}
    </div>
  );
}

export default function FileTree() {
  const files = useStore(sel.files);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return files;
    const q = search.toLowerCase();
    return files.filter((f) => f.path.toLowerCase().includes(q));
  }, [files, search]);

  const tree = useMemo(() => buildTree(filtered), [filtered]);

  return (
    <div className="w-[280px] shrink-0 border-l border-surface-border flex flex-col bg-surface">
      <div className="px-3 py-2 border-b border-surface-border">
        <div className="flex items-center gap-2 bg-surface-overlay rounded-md px-2 py-1.5">
          <Search size={12} className="text-gray-600 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="bg-transparent text-xs text-gray-300 placeholder-gray-600 w-full focus:outline-none"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto py-1">
        {Object.values(tree.children)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((node) => (
            <TreeNode key={node.path} node={node} depth={0} />
          ))}
        {files.length === 0 && (
          <div className="text-xs text-gray-600 text-center py-12">No files yet</div>
        )}
      </div>
    </div>
  );
}
