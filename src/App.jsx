import React, { useState, useEffect } from 'react';
import { Sun, Moon, Menu } from 'lucide-react';
import Sidebar from './components/layout/Sidebar';
import DashboardHome from './components/modules/dashboard/DashboardHome';
import ExpenseTracker from './components/modules/expenses/ExpenseTracker';
import VisaStatus from './components/modules/visa/VisaStatus';
import SubscriptionManager from './components/modules/subscriptions/SubscriptionManager';
import TodoList from './components/modules/todo/TodoList';
import SettingsView from './components/modules/settings/SettingsView';

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    // Check initial dark mode from local storage via standard api or system pref
    if (typeof window !== 'undefined') {
      const storedPref = localStorage.getItem('utility_theme_pref');
      if (storedPref) {
        const pref = JSON.parse(storedPref);
        if (pref === 'dark') return true;
        if (pref === 'light') return false;
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      // Set background on body for overscroll
      document.body.style.backgroundColor = '#020617'; // slate-950
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc'; // slate-50
    }
  }, [darkMode]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardHome />;
      case 'expenses':
        return <ExpenseTracker />;
      case 'visa':
        return <VisaStatus />;
      case 'subscriptions':
        return <SubscriptionManager />;
      case 'todo':
        return <TodoList />;
      case 'settings':
        return <SettingsView darkMode={darkMode} setDarkMode={setDarkMode} />;
      default:
        return <DashboardHome />;
    }
  };

  const activeTitle = {
    dashboard: 'Nexus | Dashboard',
    expenses: 'Nexus | Expenses',
    visa: 'Nexus | Visa Status',
    subscriptions: 'Nexus | Subscriptions',
    todo: 'Nexus | Tasks',
    settings: 'Nexus | Settings'
  }[activeTab];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 transition-colors duration-300 overflow-hidden selection:bg-blue-200 dark:selection:bg-blue-900/50">

      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={isMobileMenuOpen} setIsOpen={setIsMobileMenuOpen} />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto pb-6 text-slate-800 dark:text-slate-100 relative">

        {/* Header */}
        <header className="sticky top-0 z-40 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-transparent dark:border-slate-800/80 p-4 md:px-8 md:py-6 flex justify-between items-center transition-colors duration-300">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-amber-300 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open mobile menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold tracking-tight">{activeTitle}</h1>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-500 hover:text-slate-800 dark:bg-slate-900 dark:text-amber-400/80 dark:hover:text-amber-300 shadow-sm border border-slate-200 dark:border-slate-800 dark:hover:shadow-md"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </header>

        {/* Dynamic Module Rendering */}
        <div className="flex-1 p-4 md:p-8 pt-2 max-w-7xl mx-auto w-full">
          {renderContent()}
        </div>

      </main>

    </div>
  );
}
