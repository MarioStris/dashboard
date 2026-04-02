import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Diamond, ChevronLeft, ChevronRight, LayoutDashboard, Settings,
  Users, FolderPlus, BarChart3, Bell, Shield, Database, Zap, HelpCircle,
} from 'lucide-react';
import { useStore } from '../stores/store';

const MENU_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', section: 'main' },
  { id: 'projects', icon: FolderPlus, label: 'New Project', section: 'main' },
  { id: 'agents', icon: Users, label: 'Agents', section: 'main' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics', section: 'main' },
  { id: 'notifications', icon: Bell, label: 'Notifications', section: 'admin' },
  { id: 'infrastructure', icon: Database, label: 'Infrastructure', section: 'admin' },
  { id: 'automations', icon: Zap, label: 'Automations', section: 'admin' },
  { id: 'security', icon: Shield, label: 'Security', section: 'admin' },
  { id: 'settings', icon: Settings, label: 'Settings', section: 'admin' },
  { id: 'help', icon: HelpCircle, label: 'Help', section: 'footer' },
];

export default function Sidebar({ collapsed, onToggle, onNewProject }) {
  const activeView = useStore((s) => s.activeView);
  const setActiveView = (view) => useStore.setState({ activeView: view });

  const handleClick = (id) => {
    if (id === 'projects') {
      onNewProject?.();
    } else {
      setActiveView(id);
    }
  };

  const mainItems = MENU_ITEMS.filter((i) => i.section === 'main');
  const adminItems = MENU_ITEMS.filter((i) => i.section === 'admin');
  const footerItems = MENU_ITEMS.filter((i) => i.section === 'footer');

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="h-screen flex flex-col bg-surface-raised border-r border-surface-border shrink-0 overflow-hidden relative z-20"
    >
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-surface-border shrink-0">
        <Diamond className="text-accent shrink-0" size={22} />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="ml-3 font-bold text-sm tracking-tight whitespace-nowrap"
            >
              Agent Hub
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Main menu */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {mainItems.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            active={activeView === item.id}
            collapsed={collapsed}
            onClick={() => handleClick(item.id)}
          />
        ))}

        {/* Admin section divider */}
        <div className="pt-4 pb-1">
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="px-2 text-[10px] font-semibold text-gray-600 uppercase tracking-widest"
              >
                Administration
              </motion.div>
            )}
          </AnimatePresence>
          {collapsed && <div className="h-px bg-surface-border mx-2" />}
        </div>

        {adminItems.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            active={activeView === item.id}
            collapsed={collapsed}
            onClick={() => handleClick(item.id)}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-surface-border py-2 px-2 space-y-1">
        {footerItems.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            active={activeView === item.id}
            collapsed={collapsed}
            onClick={() => handleClick(item.id)}
          />
        ))}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute top-4 -right-3 w-6 h-6 bg-surface-overlay border border-surface-border rounded-full flex items-center justify-center text-gray-500 hover:text-white hover:bg-accent transition-all shadow-lg z-30"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  );
}

function SidebarItem({ item, active, collapsed, onClick }) {
  const Icon = item.icon;

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`w-full flex items-center gap-3 rounded-lg transition-all duration-200 ${
        collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
      } ${
        active
          ? 'bg-accent/15 text-accent border border-accent/20'
          : 'text-gray-400 hover:text-gray-200 hover:bg-surface-overlay border border-transparent'
      }`}
      title={collapsed ? item.label : undefined}
    >
      <Icon size={18} className="shrink-0" />
      <AnimatePresence>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.15 }}
            className="text-xs font-medium whitespace-nowrap"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
