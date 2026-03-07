import React, { useState } from 'react';
import Card from '../../ui/Card';
import useLocalStorage from '../../../hooks/useLocalStorage';
import { useAuth } from '../../../contexts/AuthContext';
import { useActiveDevices } from '../../../hooks/useActiveDevices';
import { User, Cloud, HardDriveDownload, Trash2, Smartphone, Monitor, Moon, Sun, MonitorSmartphone, Palette, CheckCircle2, Laptop, Clock } from 'lucide-react';

// Helper to determine device type from User-Agent
const getDeviceType = () => {
    if (typeof window === 'undefined') return { name: 'Unknown Device', icon: Monitor };

    const ua = navigator.userAgent;
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
        return { name: 'Tablet (iPad/Android)', icon: MonitorSmartphone };
    }
    if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
        return { name: 'Mobile Phone', icon: Smartphone };
    }
    if (ua.includes('Mac')) return { name: 'Mac Computer', icon: Laptop };
    if (ua.includes('Win')) return { name: 'Windows PC', icon: Monitor };
    if (ua.includes('Linux')) return { name: 'Linux OS', icon: Monitor };

    return { name: 'Desktop Browser', icon: Monitor };
};

const getIconForDeviceName = (name) => {
    if (name.includes('Tablet')) return MonitorSmartphone;
    if (name.includes('Phone')) return Smartphone;
    if (name.includes('Mac')) return Laptop;
    if (name.includes('Windows') || name.includes('Linux') || name.includes('Desktop')) return Monitor;
    return Cloud;
};

export default function SettingsView({ darkMode, setDarkMode }) {
    const { user } = useAuth();
    const [themePreference, setThemePreference] = useLocalStorage('utility_theme_pref', 'system');
    const device = getDeviceType();
    const { devices } = useActiveDevices(device.name);

    const otherDevices = devices.filter(d => d.device_name !== device.name);

    const handleClearData = () => {
        if (window.confirm("Are you sure you want to delete all local data? This action cannot be undone.")) {
            localStorage.clear();
            window.location.reload();
        }
    };

    const handleExportData = () => {
        const data = JSON.stringify(localStorage);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `utility-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
    };

    return (
        <div className="flex flex-col gap-6 animate-fade-in pb-8">

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Profile & Account Settings */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <Card title={
                        <div className="flex items-center gap-2">
                            <User className="w-5 h-5 text-blue-500" />
                            <span>Account Profile</span>
                        </div>
                    }>
                        <div className="flex flex-col sm:flex-row gap-4 items-center">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-slate-400 to-slate-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-slate-500/30">
                                U
                            </div>
                            <div className="flex-1 w-full text-center sm:text-left">
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white">{user?.email || 'Authenticated User'}</h3>
                                <p className="text-slate-500">Personal Account</p>
                                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                                    <Cloud className="w-3.5 h-3.5" /> Cloud Synced
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card title={
                        <div className="flex items-center gap-2">
                            <Cloud className="w-5 h-5 text-indigo-500" />
                            <span>Cloud Sync & Devices</span>
                        </div>
                    }>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                            Your data is automatically synchronized via Supabase Database across all your devices.
                        </p>

                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="p-4 border-2 border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-900/20 rounded-xl flex items-center gap-3 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-12 h-12 bg-indigo-500 rounded-bl-full opacity-10"></div>
                                <device.icon className="w-8 h-8 text-indigo-500 relative z-10" />
                                <div className="relative z-10">
                                    <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{device.name}</p>
                                    <p className="text-[10px] text-emerald-500 uppercase tracking-widest font-bold flex items-center gap-1 mt-0.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                        Active Now
                                    </p>
                                </div>
                            </div>

                            {otherDevices.length === 0 ? (
                                <div className="p-4 border border-slate-100 dark:border-slate-800/80 rounded-xl flex items-center justify-center gap-2 text-slate-400">
                                    <Cloud className="w-5 h-5" />
                                    <span className="text-sm font-medium">No other devices found</span>
                                </div>
                            ) : (
                                otherDevices.map(d => {
                                    const DeviceIcon = getIconForDeviceName(d.device_name);
                                    return (
                                        <div key={d.id} className="p-4 border border-slate-100 dark:border-slate-800/80 rounded-xl flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                                <DeviceIcon className="w-4 h-4 text-slate-500" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{d.device_name}</p>
                                                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(d.last_active).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                </p>
                                            </div>
                                            <CheckCircle2 className="w-5 h-5 text-slate-300 dark:text-slate-700" />
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </Card>
                </div>

                {/* Preferences & System */}
                <div className="lg:col-span-1 flex flex-col gap-6">
                    <Card title={
                        <div className="flex items-center gap-2">
                            <Palette className="w-5 h-5 text-amber-500" />
                            <span>Appearance</span>
                        </div>
                    }>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Theme Preference</label>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        onClick={() => { setThemePreference('light'); setDarkMode(false); }}
                                        className={`flex flex-col items-center justify-center py-3 border-2 rounded-xl transition-all ${themePreference === 'light' ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'}`}
                                    >
                                        <Sun className="w-5 h-5 mb-1" />
                                        <span className="text-xs font-bold">Light</span>
                                    </button>
                                    <button
                                        onClick={() => { setThemePreference('dark'); setDarkMode(true); }}
                                        className={`flex flex-col items-center justify-center py-3 border-2 rounded-xl transition-all ${themePreference === 'dark' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'}`}
                                    >
                                        <Moon className="w-5 h-5 mb-1" />
                                        <span className="text-xs font-bold">Dark</span>
                                    </button>
                                    <button
                                        onClick={() => {
                                            setThemePreference('system');
                                            const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                                            setDarkMode(isSystemDark);
                                        }}
                                        className={`flex flex-col items-center justify-center py-3 border-2 rounded-xl transition-all ${themePreference === 'system' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'}`}
                                    >
                                        <MonitorSmartphone className="w-5 h-5 mb-1" />
                                        <span className="text-xs font-bold">System</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card title={
                        <div className="flex items-center gap-2">
                            <HardDriveDownload className="w-5 h-5 text-emerald-500" />
                            <span>Data Management</span>
                        </div>
                    }>
                        <div className="space-y-3">
                            <button
                                onClick={handleExportData}
                                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 transition-all group"
                            >
                                <div className="flex flex-col text-left">
                                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">Export Backup</span>
                                    <span className="text-xs text-slate-500">Download your data as JSON</span>
                                </div>
                                <HardDriveDownload className="w-5 h-5 text-slate-400 group-hover:text-emerald-500" />
                            </button>

                            <div className="h-px bg-slate-100 dark:bg-slate-800 my-4"></div>

                            <button
                                onClick={handleClearData}
                                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/40 transition-all group"
                            >
                                <div className="flex flex-col text-left">
                                    <span className="font-bold text-sm text-red-600 dark:text-red-400">Clear All Data</span>
                                    <span className="text-xs text-red-500/70">Reset app entirely</span>
                                </div>
                                <Trash2 className="w-5 h-5 text-red-500" />
                            </button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
