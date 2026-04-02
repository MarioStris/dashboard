import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../stores/store';
import PhasePipeline from './PhasePipeline';
import AgentGrid from './AgentGrid';
import AgentDetail from './AgentDetail';
import FileTree from './FileTree';

export default function ProjectDetailView({ onBack }) {
  const project = useStore((s) => s.project);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      className="flex-1 flex flex-col min-h-0"
    >
      {/* Project header with back button */}
      <div className="h-12 flex items-center gap-3 px-5 border-b border-surface-border bg-surface-raised shrink-0">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-surface-overlay transition-all"
        >
          <ArrowLeft size={16} />
        </motion.button>
        <span className="text-sm font-semibold">{project.name}</span>
        <span className="text-xs text-gray-600">{project.path}</span>
      </div>

      <PhasePipeline />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <AgentGrid />
        <AgentDetail />
        <FileTree />
      </div>
    </motion.div>
  );
}
