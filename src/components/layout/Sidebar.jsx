import React from 'react';
import { LayoutDashboard, Receipt, PlaneTakeoff, Repeat, ListTodo, Zap, Settings } from 'lucide-react';

const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'visa', label: 'Visa Status', icon: PlaneTakeoff },
    { id: 'subscriptions', label: 'Subscriptions', icon: Repeat },
    { id: 'todo', label: 'Tasks', icon: ListTodo },
    { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen }) {
    return (
        <>
            {/* Mobile Backdrop Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden animate-fade-in"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <aside className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800/80 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl md:shadow-none md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Logo area */}
                    <div className="flex items-center p-6 border-b border-slate-100 dark:border-slate-800/80">
                        <Zap className="w-8 h-8 mr-3 text-blue-500 fill-blue-500/20" />
                        <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Nexus<span className="text-blue-500">.</span></h1>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex-1 px-4 py-6 overflow-y-auto">
                        <ul className="flex flex-col space-y-1">
                            {NAV_ITEMS.map((item) => {
                                const isActive = activeTab === item.id;
                                const Icon = item.icon;
                                return (
                                    <li key={item.id}>
                                        <button
                                            onClick={() => {
                                                setActiveTab(item.id);
                                                if (window.innerWidth < 768) {
                                                    setIsOpen(false);
                                                }
                                            }}
                                            className={`w-full flex flex-row items-center justify-start px-4 py-3.5 rounded-xl transition-all duration-200 group
                      ${isActive
                                                    ? 'bg-blue-50 dark:bg-slate-900 shadow-sm text-blue-600 dark:text-blue-400 font-bold'
                                                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:text-slate-900 dark:hover:text-slate-200'
                                                }`}
                                        >
                                            <Icon className={`w-5 h-5 mr-3 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                            <span className="text-sm font-medium tracking-wide">{item.label}</span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                </div>
            </aside>
        </>
    );
}
