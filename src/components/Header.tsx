import React, { useState } from 'react';
import { Shield, Sparkles, LayoutDashboard, Globe, Zap, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  currentView: 'public' | 'admin';
  onNavigate: (view: 'public' | 'admin') => void;
  newLeadsCount?: number;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  currentView, 
  onNavigate, 
  newLeadsCount = 0,
  isDarkMode: propsIsDarkMode,
  onToggleDarkMode: propsOnToggleDarkMode,
}) => {
  const [internalDarkMode, setInternalDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('leadflow_theme');
      if (saved) return saved === 'dark';
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const isDark = propsIsDarkMode !== undefined ? propsIsDarkMode : internalDarkMode;

  const handleToggle = () => {
    if (propsOnToggleDarkMode) {
      propsOnToggleDarkMode();
    } else {
      const next = !internalDarkMode;
      setInternalDarkMode(next);
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('leadflow_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('leadflow_theme', 'light');
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigate('public')} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-200 dark:shadow-none group-hover:bg-blue-700 transition-colors">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                LeadFlow Pro
              </span>
              <span className="text-[10px] font-bold tracking-wider uppercase bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                PRO
              </span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 hidden sm:block">Digital Heroes Lead Capture Engine</p>
          </div>
        </div>

        {/* View Switcher Controls & Dark Mode Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1 sm:gap-2 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80">
            <button
              onClick={() => onNavigate('public')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                currentView === 'public'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/80 dark:border-slate-700'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
              }`}
              id="nav-public-btn"
            >
              <Globe className="w-4 h-4" />
              <span>Public View</span>
            </button>

            <button
              onClick={() => onNavigate('admin')}
              className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 relative cursor-pointer ${
                currentView === 'admin'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm border border-slate-200/80 dark:border-slate-700'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
              }`}
              id="nav-admin-btn"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Admin Dashboard</span>
              {newLeadsCount > 0 && (
                <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full ml-1">
                  {newLeadsCount}
                </span>
              )}
            </button>
          </div>

          {/* Dark Mode Toggle Button */}
          <button
            onClick={handleToggle}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer relative group flex items-center justify-center"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme mode"
            id="theme-toggle-btn"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400 fill-amber-400/20" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700 fill-slate-700/10" />
            )}
            
            {/* Hover Tooltip */}
            <span className="absolute -bottom-9 right-0 hidden group-hover:block bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[10px] font-bold px-2 py-1 rounded shadow-md whitespace-nowrap z-50 pointer-events-none">
              {isDark ? 'Light Theme' : 'Dark Theme'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
