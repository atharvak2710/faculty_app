/**
 * Sidebar Component
 * Navigation sidebar with active route highlighting
 */
import { NavLink } from 'react-router-dom';
import {
  HiOutlineViewGrid,
  HiOutlineClipboardList,
  HiOutlineCalendar,
  HiOutlineFolder,
  HiOutlineX,
} from 'react-icons/hi';

const navItems = [
  { path: '/', label: 'Dashboard', icon: HiOutlineViewGrid },
  { path: '/tasks', label: 'Tasks', icon: HiOutlineClipboardList },
  { path: '/leaves', label: 'Leaves', icon: HiOutlineCalendar },
  { path: '/files', label: 'Files', icon: HiOutlineFolder },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 z-50 lg:z-30
          h-screen w-72 lg:w-64
          glass-card rounded-none border-y-0 border-l-0
          transform transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          flex flex-col
        `}
      >
        {/* Mobile Close Button */}
        <div className="lg:hidden flex justify-end p-4">
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-700"
          >
            <HiOutlineX className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider px-4 mb-4">
            Navigation
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20'
                    : 'text-surface-500 hover:bg-surface-100 hover:text-surface-800 dark:hover:bg-surface-700 dark:hover:text-surface-100'
                }`
              }
            >
              <item.icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
              <span className="text-sm">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-surface-200 dark:border-surface-700">
          <div className="glass-card p-4 bg-gradient-to-br from-primary-50 to-primary-100/50 dark:from-primary-900/20 dark:to-primary-800/10 border-primary-200/50 dark:border-primary-700/30">
            <p className="text-xs font-semibold text-primary-600 dark:text-primary-400">Task & Leave Manager</p>
            <p className="text-xs text-primary-400 dark:text-primary-500 mt-1">v1.0.0 • AWS Ready</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
