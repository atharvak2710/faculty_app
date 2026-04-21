/**
 * Navbar Component
 * Top navigation with dark mode toggle and user info
 */
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { HiOutlineSun, HiOutlineMoon, HiOutlineLogout, HiOutlineMenu } from 'react-icons/hi';

const Navbar = ({ darkMode, setDarkMode, onToggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <nav className="glass-card rounded-none border-x-0 border-t-0 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
      {/* Left Section */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"
        >
          <HiOutlineMenu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
            <span className="text-white font-bold text-sm">SF</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              Smart Faculty
            </h1>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Dark Mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2.5 rounded-xl bg-surface-100 dark:bg-surface-700 hover:bg-surface-200 dark:hover:bg-surface-600 transition-all duration-300"
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? (
            <HiOutlineSun className="w-5 h-5 text-amber-400" />
          ) : (
            <HiOutlineMoon className="w-5 h-5 text-surface-500" />
          )}
        </button>

        {/* User Info */}
        <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-surface-200 dark:border-surface-700">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-surface-800 dark:text-surface-100">{user?.name}</p>
            <p className="text-xs text-surface-400">Teacher</p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="p-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-surface-400 hover:text-red-500 transition-all duration-300"
          title="Logout"
        >
          <HiOutlineLogout className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
