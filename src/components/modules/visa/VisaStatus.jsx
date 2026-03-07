import React, { useState, useEffect } from 'react';
import Card from '../../ui/Card';
import { useVisas } from '../../../hooks/useVisas';
import { Clock, ShieldCheck, Pencil } from 'lucide-react';

export default function VisaStatus() {
    const { visaDetails, loading, saveVisa } = useVisas();

    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, expired: false });
    const [reportTimeLeft, setReportTimeLeft] = useState({ days: 0, hours: 0, expired: false });
    const [editingSection, setEditingSection] = useState(null); // 'visa' | 'report' | null
    const [editForm, setEditForm] = useState(visaDetails);

    // Quick log state
    const [logDateStr, setLogDateStr] = useState(new Date().toISOString().split('T')[0]);
    const [logValidMonths, setLogValidMonths] = useState(1);

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date();
            const deadlineDate = new Date(visaDetails.deadline);
            deadlineDate.setHours(23, 59, 59, 999);
            const difference = deadlineDate - now;

            if (difference <= 0) {
                setTimeLeft({ days: 0, hours: 0, expired: true });
            } else {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    expired: false
                });
            }

            const reportDate = visaDetails.report_date || visaDetails.reportDate || new Date(new Date().setDate(new Date().getDate() + 90)).toISOString().split('T')[0];
            const reportDeadlineDate = new Date(reportDate);
            reportDeadlineDate.setHours(23, 59, 59, 999);
            const reportDiff = reportDeadlineDate - now;

            if (reportDiff <= 0) {
                setReportTimeLeft({ days: 0, hours: 0, expired: true });
            } else {
                setReportTimeLeft({
                    days: Math.floor(reportDiff / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((reportDiff / (1000 * 60 * 60)) % 24),
                    expired: false
                });
            }
        };

        if (visaDetails && Object.keys(visaDetails).length > 0) {
            calculateTimeLeft();
        }
        const timer = setInterval(() => {
            if (visaDetails && Object.keys(visaDetails).length > 0) calculateTimeLeft();
        }, 1000 * 60 * 60);
        return () => clearInterval(timer);
    }, [visaDetails]);

    if (loading || !visaDetails) {
        return (
            <div className="flex flex-col gap-6 animate-fade-in pb-8">
                <Card>
                    <div className="h-40 flex items-center justify-center">
                        <span className="w-6 h-6 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></span>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 animate-fade-in pb-8">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Visa Status Card */}
                <Card
                    title="Visa Status"
                    action={
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => {
                                    setLogDateStr(new Date().toISOString().split('T')[0]);
                                    setLogValidMonths(1);
                                    setEditingSection('visa-log');
                                }}
                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs sm:text-sm font-bold rounded-lg transition-all active:scale-95"
                            >
                                <Clock className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Log Visit</span>
                                <span className="sm:hidden">Log</span>
                            </button>
                            <button
                                onClick={() => {
                                    setEditForm(visaDetails);
                                    setEditingSection('visa');
                                }}
                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-bold rounded-lg transition-all active:scale-95"
                            >
                                <Pencil className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Edit</span>
                                <span className="sm:hidden">Edit</span>
                            </button>
                        </div>
                    }
                    className={(editingSection === 'visa' || editingSection === 'visa-log') ? 'ring-2 ring-blue-500' : ''}
                >
                    {editingSection === 'visa' ? (
                        <div className="space-y-4 animate-fade-in">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Visa Type</label>
                                <input
                                    type="text" className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors"
                                    value={editForm.type} onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Expiration Date</label>
                                <input
                                    type="date" className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors"
                                    value={editForm.deadline} onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button onClick={() => setEditingSection(null)} className="px-4 py-2 text-slate-600 text-sm font-medium hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors">Cancel</button>
                                <button onClick={() => { saveVisa({ ...visaDetails, type: editForm.type, deadline: editForm.deadline, reportDate: visaDetails.report_date }); setEditingSection(null); }} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-bold rounded-xl transition-colors shadow-sm active:scale-95">Save</button>
                            </div>
                        </div>
                    ) : editingSection === 'visa-log' ? (
                        <div className="space-y-4 animate-fade-in">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Visit Date</label>
                                <input
                                    type="date" className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors mb-4"
                                    value={logDateStr} onChange={(e) => setLogDateStr(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Valid Months</label>
                                <select
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors"
                                    value={logValidMonths}
                                    onChange={(e) => setLogValidMonths(parseInt(e.target.value))}
                                >
                                    <option value={1}>1 Month</option>
                                    <option value={3}>3 Months</option>
                                    <option value={6}>6 Months</option>
                                    <option value={12}>12 Months</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button onClick={() => setEditingSection(null)} className="px-4 py-2 text-slate-600 text-sm font-medium hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors">Cancel</button>
                                <button onClick={() => {
                                    const visitDate = new Date(logDateStr);
                                    visitDate.setMonth(visitDate.getMonth() + logValidMonths);
                                    saveVisa({ ...visaDetails, deadline: visitDate.toISOString().split('T')[0], reportDate: visaDetails.report_date });
                                    setEditingSection(null);
                                }} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl transition-colors shadow-sm active:scale-95">Save Quick Log</button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-fade-in">
                            <div className={`p-6 rounded-2xl text-center transition-colors shadow-sm flex flex-col justify-center items-center relative overflow-hidden
                      ${timeLeft.expired
                                    ? 'bg-red-50 border border-red-100 dark:bg-red-900/20 dark:border-red-900/50'
                                    : timeLeft.days <= 7
                                        ? 'bg-orange-50 border border-orange-100 dark:bg-orange-900/20 dark:border-orange-900/50'
                                        : 'bg-blue-50 border border-blue-100 dark:bg-blue-900/20 dark:border-blue-900/50'}`}>

                                <Clock className={`absolute -right-6 -bottom-6 w-32 h-32 opacity-5 ${timeLeft.expired ? 'text-red-900' : timeLeft.days <= 7 ? 'text-orange-900' : 'text-blue-900'}`} />
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4 relative z-10">Time Until Renewal</h3>

                                <div className="flex justify-center items-baseline gap-4 mb-4 relative z-10 text-center mx-auto">
                                    {timeLeft.expired ? (
                                        <span className="text-2xl font-black text-red-600 dark:text-red-400 tracking-widest">EXPIRED</span>
                                    ) : (
                                        <>
                                            <div className="flex flex-col items-center">
                                                <span className={`text-4xl sm:text-5xl font-black tracking-tighter leading-none ${timeLeft.days <= 7 ? 'text-orange-600 dark:text-orange-400' : 'text-blue-600 dark:text-blue-400'}`}>
                                                    {timeLeft.days}
                                                </span>
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-1">Days</span>
                                            </div>
                                            <div className="text-3xl font-light text-slate-300 dark:text-slate-600 -mt-4">:</div>
                                            <div className="flex flex-col items-center">
                                                <span className={`text-4xl sm:text-5xl font-black tracking-tighter leading-none ${timeLeft.days <= 7 ? 'text-orange-600 dark:text-orange-400' : 'text-blue-600 dark:text-blue-400'}`}>
                                                    {timeLeft.hours.toString().padStart(2, '0')}
                                                </span>
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-1">Hours</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="inline-flex items-center gap-1.5 bg-white/60 dark:bg-slate-900/50 px-3 py-1.5 rounded-full relative z-10 w-fit mx-auto text-center">
                                    <ShieldCheck className={`w-3.5 h-3.5 ${timeLeft.expired ? 'text-red-500' : 'text-green-500'}`} />
                                    <span className="text-slate-600 dark:text-slate-400 text-xs font-medium">
                                        Deadline: <strong className="text-slate-900 dark:text-white ml-0.5">{new Date(visaDetails.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</strong>
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </Card>

                {/* 90 Days Report Card */}
                <Card
                    title="90 Days Report"
                    action={
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => {
                                    const latestVisit = visaDetails.report_date || visaDetails.reportDate || new Date().toISOString().split('T')[0];
                                    setLogDateStr(latestVisit);
                                    setEditingSection('report-log');
                                }}
                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-bold rounded-lg transition-all active:scale-95"
                            >
                                <Clock className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Log Visit</span>
                                <span className="sm:hidden">Log</span>
                            </button>
                            <button
                                onClick={() => {
                                    setEditForm(visaDetails);
                                    setEditingSection('report');
                                }}
                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-bold rounded-lg transition-all active:scale-95"
                            >
                                <Pencil className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Edit</span>
                                <span className="sm:hidden">Edit</span>
                            </button>
                        </div>
                    }
                    className={(editingSection === 'report' || editingSection === 'report-log') ? 'ring-2 ring-emerald-500' : ''}
                >
                    {editingSection === 'report' ? (
                        <div className="space-y-4 animate-fade-in">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Deadline Date</label>
                                <input
                                    type="date" className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:emerald-500 outline-none transition-colors"
                                    value={editForm.report_date || editForm.reportDate || ''} onChange={(e) => setEditForm({ ...editForm, report_date: e.target.value, reportDate: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button onClick={() => setEditingSection(null)} className="px-4 py-2 text-slate-600 text-sm font-medium hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors">Cancel</button>
                                <button onClick={() => { saveVisa({ ...visaDetails, reportDate: editForm.report_date || editForm.reportDate }); setEditingSection(null); }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors shadow-sm active:scale-95">Save</button>
                            </div>
                        </div>
                    ) : editingSection === 'report-log' ? (
                        <div className="space-y-4 animate-fade-in">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Latest Visit Date</label>
                                <input
                                    type="date" className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:emerald-500 outline-none transition-colors"
                                    value={logDateStr} onChange={(e) => setLogDateStr(e.target.value)}
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button onClick={() => setEditingSection(null)} className="px-4 py-2 text-slate-600 text-sm font-medium hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors">Cancel</button>
                                <button onClick={() => {
                                    const visitDate = new Date(logDateStr);
                                    visitDate.setDate(visitDate.getDate() + 90);
                                    saveVisa({ ...visaDetails, reportDate: visitDate.toISOString().split('T')[0] });
                                    setEditingSection(null);
                                }} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors shadow-sm active:scale-95">Save Quick Log</button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-fade-in flex flex-col h-full justify-end">
                            <div className={`p-6 rounded-2xl text-center transition-colors shadow-sm flex flex-col justify-center items-center relative overflow-hidden flex-1
                      ${reportTimeLeft.expired
                                    ? 'bg-red-50 border border-red-100 dark:bg-red-900/20 dark:border-red-900/50'
                                    : reportTimeLeft.days <= 14
                                        ? 'bg-orange-50 border border-orange-100 dark:bg-orange-900/20 dark:border-orange-900/50'
                                        : 'bg-emerald-50 border border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-900/50'}`}>

                                <Clock className={`absolute -right-6 -bottom-6 w-32 h-32 opacity-5 ${reportTimeLeft.expired ? 'text-red-900' : reportTimeLeft.days <= 14 ? 'text-orange-900' : 'text-emerald-900'}`} />
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4 relative z-10">Time Until Next Report</h3>

                                <div className="flex justify-center items-baseline gap-4 mb-4 relative z-10 text-center mx-auto">
                                    {reportTimeLeft.expired ? (
                                        <span className="text-2xl font-black text-red-600 dark:text-red-400 tracking-widest">DUE NOW</span>
                                    ) : (
                                        <>
                                            <div className="flex flex-col items-center">
                                                <span className={`text-4xl sm:text-5xl font-black tracking-tighter leading-none ${reportTimeLeft.days <= 14 ? 'text-orange-600 dark:text-orange-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                                    {reportTimeLeft.days}
                                                </span>
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-1">Days</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="inline-flex items-center gap-1.5 bg-white/60 dark:bg-slate-900/50 px-3 py-1.5 rounded-full relative z-10 w-fit mx-auto text-center">
                                    <ShieldCheck className={`w-3.5 h-3.5 ${reportTimeLeft.expired ? 'text-red-500' : 'text-emerald-500'}`} />
                                    <span className="text-slate-600 dark:text-slate-400 text-xs font-medium">
                                        Deadline Date: <strong className="text-slate-900 dark:text-white ml-0.5">{new Date(visaDetails.report_date || visaDetails.reportDate || new Date(new Date().setDate(new Date().getDate() + 90))).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</strong>
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </Card>

            </div>
        </div>
    );
}
