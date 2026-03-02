import React, { useState, useMemo } from 'react';
import Card from '../../ui/Card';
import useLocalStorage from '../../../hooks/useLocalStorage';
import { Plus, CalendarClock, Pencil, Trash2, Tag } from 'lucide-react';

export default function SubscriptionManager() {
    // Keep using the same storage key to not lose user data completely, 
    // though the shape will change slightly. We'll add fallbacks for legacy data.
    const [subscriptions, setSubscriptions] = useLocalStorage('utility_subscriptions', []);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialFormState = {
        serviceName: '',
        cost: '',
        buyDate: new Date().toISOString().split('T')[0],
        durationMonths: 1
    };

    const [formData, setFormData] = useState(initialFormState);

    const handleSave = (e) => {
        e.preventDefault();
        if (!formData.serviceName || !formData.cost || isNaN(formData.cost)) return;

        const baseColor = '#6366f1'; // Default Indigo

        if (editingId) {
            setSubscriptions(prev => prev.map(sub =>
                sub.id === editingId ? {
                    ...sub,
                    name: formData.serviceName,
                    cost: parseFloat(formData.cost),
                    buyDate: formData.buyDate,
                    durationMonths: parseInt(formData.durationMonths, 10),
                    // remove legacy fields to clean up
                    cycle: undefined,
                    nextPaymentDate: undefined
                } : sub
            ));
        } else {
            const newSub = {
                id: Date.now().toString(),
                name: formData.serviceName,
                color: baseColor,
                cost: parseFloat(formData.cost),
                buyDate: formData.buyDate,
                durationMonths: parseInt(formData.durationMonths, 10)
            };
            setSubscriptions(prev => [...prev, newSub]);
        }

        setFormData(initialFormState);
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (sub) => {
        // Fallbacks for legacy data that might not have buyDate or durationMonths
        const defaultDate = sub.nextPaymentDate || new Date().toISOString().split('T')[0];

        setFormData({
            serviceName: sub.name,
            cost: sub.cost,
            buyDate: sub.buyDate || defaultDate,
            durationMonths: sub.durationMonths || (sub.cycle === 'yearly' ? 12 : 1)
        });
        setEditingId(sub.id);
        setShowForm(true);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this subscription?')) {
            setSubscriptions(prev => prev.filter(sub => sub.id !== id));
        }
    };

    const subscriptionsWithStatus = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return subscriptions.map(sub => {
            // Support legacy data implicitly
            const bDate = sub.buyDate || sub.nextPaymentDate || new Date().toISOString().split('T')[0];
            const duration = sub.durationMonths || (sub.cycle === 'yearly' ? 12 : 1);

            let nextDate = new Date(bDate);
            nextDate.setMonth(nextDate.getMonth() + duration);

            // Forward calculation if nextDate is in the past
            while (nextDate < today) {
                nextDate.setMonth(nextDate.getMonth() + duration);
            }

            const diffTime = nextDate - today;
            const daysUntil = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            return {
                ...sub,
                currentNextDate: nextDate,
                daysUntil,
                isUrgent: daysUntil <= 7,
                buyDateFallback: bDate,
                durationFallback: duration
            };
        }).sort((a, b) => a.daysUntil - b.daysUntil);
    }, [subscriptions]);

    return (
        <div className="flex flex-col gap-6 animate-fade-in pb-8">
            <Card
                title="Subscriptions"
                action={
                    <button
                        onClick={() => {
                            if (showForm) {
                                setShowForm(false);
                                setEditingId(null);
                                setFormData(initialFormState);
                            } else {
                                setShowForm(true);
                            }
                        }}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-xl transition-all shadow-sm active:scale-95 border border-indigo-200 dark:border-indigo-900 ${showForm ? 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 border-transparent dark:border-transparent' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/50 dark:text-indigo-300 dark:hover:bg-indigo-900/80'}`}
                    >
                        {showForm ? 'Cancel' : <><Plus className="w-4 h-4" /> Add New</>}
                    </button>
                }
            >

                {showForm && (
                    <form onSubmit={handleSave} className="mb-8 p-6 bg-slate-50 dark:bg-slate-900/40 border-2 border-dashed border-indigo-200 dark:border-indigo-900/50 rounded-2xl animate-fade-in">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4 tracking-wide uppercase">{editingId ? 'Edit Subscription' : 'Add New Subscription'}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Service Name</label>
                                <input
                                    type="text" required placeholder="e.g. Netflix, Gym"
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-indigo-500 outline-none transition-colors"
                                    value={formData.serviceName}
                                    onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Cost (THB)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">฿</span>
                                    <input
                                        type="number" step="0.01" min="0" required
                                        className="w-full pl-8 pr-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-indigo-500 outline-none transition-colors"
                                        value={formData.cost}
                                        onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Buy Date</label>
                                <input
                                    type="date" required
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-indigo-500 outline-none transition-colors"
                                    value={formData.buyDate}
                                    onChange={(e) => setFormData({ ...formData, buyDate: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Number of Months</label>
                                <input
                                    type="number" min="1" required
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-indigo-500 outline-none transition-colors"
                                    value={formData.durationMonths}
                                    onChange={(e) => setFormData({ ...formData, durationMonths: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setFormData(initialFormState); }} className="px-5 py-2.5 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors">
                                Cancel
                            </button>
                            <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-colors shadow-sm active:scale-95">
                                {editingId ? 'Save Changes' : 'Save'}
                            </button>
                        </div>
                    </form>
                )}

                <div className="flex flex-col gap-3">
                    {subscriptionsWithStatus.length === 0 && !showForm ? (
                        <div className="text-center py-10 flex flex-col items-center justify-center opacity-50 bg-slate-50 dark:bg-slate-900/20 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                            <CalendarClock className="w-12 h-12 mb-4 text-slate-400" />
                            <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">No Subscriptions Yet</p>
                        </div>
                    ) : (
                        subscriptionsWithStatus.map((sub) => (
                            <div key={sub.id} className="group flex flex-col md:flex-row md:items-center p-4 bg-white dark:bg-slate-900/40 border-l-[4px] border border-slate-200 dark:border-slate-800/80 rounded-2xl hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-800 transition-all gap-4" style={{ borderLeftColor: sub.color || '#6366f1' }}>

                                <div className="flex items-center flex-1 gap-4 overflow-hidden">
                                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 shrink-0">
                                        <Tag className="w-4 h-4 md:w-5 md:h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="font-black text-slate-800 dark:text-slate-200 text-base md:text-lg leading-tight truncate">{sub.name}</h4>
                                        <div className="flex flex-wrap items-center gap-2 mt-1">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                {sub.durationFallback} {sub.durationFallback === 1 ? 'Month' : 'Months'}
                                            </span>
                                            <span className="text-[10px] md:text-xs font-medium text-slate-400 whitespace-nowrap truncate">
                                                Buy Date: {new Date(sub.buyDateFallback).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between md:justify-end gap-3 md:gap-8 border-t border-slate-100 dark:border-slate-800/60 md:border-0 pt-3 md:pt-0">
                                    <div className="text-left md:text-right shrink-0">
                                        <div className="text-lg md:text-xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
                                            ฿{sub.cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </div>
                                        <div className={`text-[9px] md:text-[10px] font-bold uppercase tracking-widest mt-1.5 ${sub.isUrgent ? 'text-orange-500' : 'text-indigo-500 dark:text-indigo-400'}`}>
                                            {sub.daysUntil === 0 ? 'DUE TODAY' : `NEXT IN ${sub.daysUntil} DAYS`}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
                                        <button
                                            className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 p-2 md:p-2.5 rounded-xl transition-all bg-slate-50 dark:bg-slate-800/80 md:bg-transparent"
                                            onClick={() => handleEdit(sub)}
                                            title="Edit"
                                        >
                                            <Pencil className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                        </button>
                                        <button
                                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 p-2 md:p-2.5 rounded-xl transition-all bg-slate-50 dark:bg-slate-800/80 md:bg-transparent"
                                            onClick={() => handleDelete(sub.id)}
                                            title="Remove"
                                        >
                                            <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </Card>
        </div>
    );
}
