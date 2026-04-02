import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, FolderPlus, Inbox } from 'lucide-react';
import { useStore } from '../stores/store';
import ProjectCard from './ProjectCard';

const PROJECTS_PER_PAGE = 6;

export default function ProjectGrid({ onNewProject }) {
  const [projects, setProjects] = useState([]);
  const currentPage = useStore((s) => s.currentPage);
  const setCurrentPage = (page) => useStore.setState({ currentPage: page });
  const openTab = useStore((s) => s.openTab);

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => {});
  }, []);

  // Refresh projects periodically
  useEffect(() => {
    const id = setInterval(() => {
      fetch('/api/projects')
        .then((r) => r.json())
        .then(setProjects)
        .catch(() => {});
    }, 10000);
    return () => clearInterval(id);
  }, []);

  const totalPages = Math.max(1, Math.ceil(projects.length / PROJECTS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages - 1);
  const pagedProjects = projects.slice(
    safeCurrentPage * PROJECTS_PER_PAGE,
    (safeCurrentPage + 1) * PROJECTS_PER_PAGE,
  );

  const handleSelect = (project) => {
    openTab(project);
  };

  if (projects.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-surface-overlay flex items-center justify-center mx-auto mb-4">
            <Inbox size={28} className="text-gray-600" />
          </div>
          <h3 className="text-gray-400 text-base font-medium mb-1.5">No projects found</h3>
          <p className="text-gray-600 text-sm mb-6">Create your first project to get started</p>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onNewProject}
            className="px-5 py-2.5 bg-accent hover:bg-accent-hover rounded-xl text-sm font-medium text-white transition-colors inline-flex items-center gap-2"
          >
            <FolderPlus size={16} />
            New Project
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 p-6">
      {/* Grid */}
      <div className="flex-1 min-h-0">
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 h-full auto-rows-fr"
          style={{ gridTemplateRows: 'repeat(2, minmax(0, 1fr))' }}
        >
          <AnimatePresence mode="popLayout">
            {pagedProjects.map((project, i) => (
              <ProjectCard
                key={project.path}
                project={project}
                index={i}
                onSelect={handleSelect}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-3 pt-5"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentPage(Math.max(0, safeCurrentPage - 1))}
            disabled={safeCurrentPage === 0}
            className="p-2 rounded-lg bg-surface-overlay border border-surface-border text-gray-400 hover:text-white hover:border-accent/30 transition-all disabled:opacity-30 disabled:hover:text-gray-400 disabled:hover:border-surface-border"
          >
            <ChevronLeft size={16} />
          </motion.button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }, (_, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setCurrentPage(i)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  i === safeCurrentPage
                    ? 'bg-accent text-white shadow-lg shadow-accent/20'
                    : 'bg-surface-overlay text-gray-500 hover:text-white border border-surface-border hover:border-accent/30'
                }`}
              >
                {i + 1}
              </motion.button>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setCurrentPage(Math.min(totalPages - 1, safeCurrentPage + 1))}
            disabled={safeCurrentPage >= totalPages - 1}
            className="p-2 rounded-lg bg-surface-overlay border border-surface-border text-gray-400 hover:text-white hover:border-accent/30 transition-all disabled:opacity-30 disabled:hover:text-gray-400 disabled:hover:border-surface-border"
          >
            <ChevronRight size={16} />
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}
