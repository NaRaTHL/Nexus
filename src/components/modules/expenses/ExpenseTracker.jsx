import React, { useState, useMemo } from 'react';
import Card from '../../ui/Card';
import useLocalStorage from '../../../hooks/useLocalStorage';
import { Utensils, Car, Lightbulb, Home, ShoppingBag, HeartPulse, GraduationCap, Plane, Wallet, Box, Trash2, Receipt, Edit2, X, Pencil, Eye, EyeOff, PlusCircle, MinusCircle, ArrowRightLeft } from 'lucide-react';

const CATEGORIES = [
    { id: 'food', label: 'Food & Dining', icon: Utensils },
    { id: 'transport', label: 'Transportation', icon: Car },
    { id: 'housing', label: 'Housing & Utilities', icon: Home },
    { id: 'bills', label: 'Bills & Subscriptions', icon: Lightbulb },
    { id: 'shopping', label: 'Shopping', icon: ShoppingBag },
    { id: 'health', label: 'Health & Wellness', icon: HeartPulse },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'travel', label: 'Travel', icon: Plane },
    { id: 'personal', label: 'Personal Care', icon: Wallet },
    { id: 'other', label: 'Other', icon: Box },
];

export default function ExpenseTracker() {
    const [expenses, setExpenses] = useLocalStorage('utility_expenses', []);
    const [formData, setFormData] = useState({
        type: 'expense',
        amount: '',
        category: 'food',
        description: '',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0, 5),
        note: ''
    });
    const [editingId, setEditingId] = useState(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);

    // Budget State
    const [totalBudget, setTotalBudget] = useLocalStorage('utility_monthly_budget', 5000);
    const [isEditingBudget, setIsEditingBudget] = useState(false);
    const [tempBudget, setTempBudget] = useState(totalBudget.toString());
    const [isBalanceVisible, setIsBalanceVisible] = useLocalStorage('utility_balance_visibility_pref', false);
    const [isIncomeVisible, setIsIncomeVisible] = useLocalStorage('utility_income_visibility_pref', false);

    const handleSaveBudget = () => {
        const val = parseFloat(tempBudget);
        if (!isNaN(val) && val >= 0) {
            setTotalBudget(val);
        }
        setIsEditingBudget(false);
    };

    const handleAddExpense = (e) => {
        e.preventDefault();
        if (!formData.amount || isNaN(formData.amount)) return;

        const newExpense = {
            id: editingId || Date.now().toString(),
            type: formData.type,
            amount: parseFloat(formData.amount),
            category: formData.type === 'income' ? 'other' : formData.category,
            description: formData.description || (formData.type === 'income' ? 'Salary' : CATEGORIES.find(c => c.id === formData.category)?.label),
            date: formData.date,
            time: formData.time,
            note: formData.note
        };

        if (editingId) {
            setExpenses(prev => prev.map(exp => exp.id === editingId ? newExpense : exp).sort((a, b) => {
                const dateA = new Date(`${a.date}T${a.time}`);
                const dateB = new Date(`${b.date}T${b.time}`);
                return dateB - dateA;
            }));
            setEditingId(null);
        } else {
            setExpenses(prev => [newExpense, ...prev].sort((a, b) => {
                const dateA = new Date(`${a.date}T${a.time}`);
                const dateB = new Date(`${b.date}T${b.time}`);
                return dateB - dateA;
            }));
        }

        setFormData({
            type: 'expense',
            amount: '',
            category: 'food',
            description: '',
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
            note: ''
        });
    };

    const handleEditExpense = (expense) => {
        setEditingId(expense.id);
        setFormData({
            type: expense.type || 'expense',
            amount: expense.amount.toString(),
            category: expense.category,
            description: expense.description,
            date: expense.date,
            time: expense.time || '',
            note: expense.note || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setFormData({
            type: 'expense',
            amount: '',
            category: 'food',
            description: '',
            date: new Date().toISOString().split('T')[0],
            time: new Date().toTimeString().slice(0, 5),
            note: ''
        });
    };

    const handleDeleteExpense = (id) => {
        setExpenses(prev => prev.filter(exp => exp.id !== id));
        setDeleteConfirmId(null);
    };

    const { incomeTotal, outcomeTotal, currentBalance, spentPercentage } = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        let currentIncome = 0;
        let currentExpense = 0;

        expenses.forEach(exp => {
            const expDate = new Date(exp.date);
            const isIncome = exp.type === 'income';

            // Only consider current month for stats
            if (expDate.getFullYear() === currentYear && expDate.getMonth() === currentMonth) {
                if (isIncome) {
                    currentIncome += exp.amount;
                } else {
                    currentExpense += exp.amount;
                }
            }
        });

        const netCurrent = currentIncome - currentExpense;
        // The overall available balance is the monthly budget PLUS any surplus income from this month, MINUS the expenses
        const balance = totalBudget + netCurrent;
        // The spent percentage is exactly what was spent versus the base monthly budget.
        const percent = totalBudget > 0 ? Math.min(100, Math.max(0, (currentExpense / totalBudget) * 100)) : 0;

        return {
            incomeTotal: currentIncome,
            outcomeTotal: currentExpense,
            currentBalance: balance,
            spentPercentage: percent
        };
    }, [expenses, totalBudget]);

    return (
        <div className="flex flex-col gap-6 animate-fade-in pb-8">

            {/* Total Balance Card */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 dark:from-indigo-950 dark:via-slate-950 dark:to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-900/20 border border-indigo-800/50">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse-slow"></div>
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10">
                                <Wallet className="w-6 h-6 text-indigo-200" />
                            </div>
                            <div>
                                <h2 className="text-indigo-200 text-sm font-bold tracking-widest uppercase">Total Balance</h2>
                            </div>
                        </div>

                        {/* Budget Edit Toggle */}
                        {isEditingBudget ? (
                            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md p-1 rounded-xl border border-white/10">
                                <span className="text-indigo-200 font-medium pl-2 text-sm">฿</span>
                                <input
                                    autoFocus
                                    type="number"
                                    className="w-20 text-sm py-0 bg-transparent text-white border-none outline-none font-bold placeholder-white/50 px-1"
                                    value={tempBudget}
                                    onChange={(e) => setTempBudget(e.target.value)}
                                    // Disable Enter key form submission conflict by explicitly catching it
                                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSaveBudget(); } }}
                                />
                                <button onClick={handleSaveBudget} className="px-2.5 py-1 bg-white text-indigo-900 text-[10px] uppercase tracking-wider font-bold rounded-lg hover:bg-indigo-50 transition-colors">Save</button>
                            </div>
                        ) : (
                            <button
                                onClick={() => { setTempBudget(totalBudget.toString()); setIsEditingBudget(true); }}
                                className="text-indigo-300 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-xl backdrop-blur-md transition-colors border border-transparent hover:border-white/10 flex items-center gap-2 text-xs font-bold"
                            >
                                <span className="hidden sm:inline">Monthly Income</span>
                                <Pencil className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                        <div>
                            <div className="flex items-baseline gap-3">
                                <button
                                    onClick={() => setIsBalanceVisible(!isBalanceVisible)}
                                    className="p-1.5 rounded-xl hover:bg-white/10 text-indigo-300 hover:text-white transition-colors flex items-center justify-center shrink-0 mb-1"
                                    title={isBalanceVisible ? "Hide Balance" : "Show Balance"}
                                >
                                    {isBalanceVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                                <span className="text-4xl sm:text-5xl font-black tracking-tighter transition-all duration-300">
                                    {isBalanceVisible
                                        ? currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                                        : '********'
                                    }
                                </span>
                                <span className="text-xl font-medium text-indigo-300">THB</span>
                            </div>
                            {currentBalance < 0 && (
                                <p className="text-red-400 text-xs font-bold mt-2 bg-red-500/10 inline-block px-3 py-1 rounded-lg border border-red-500/20">
                                    Warning: You have exceeded your monthly budget.
                                </p>
                            )}
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full sm:w-1/3 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                            <div className="flex justify-between text-xs font-bold text-indigo-200 mb-2">
                                <span>Spent</span>
                                <span>{spentPercentage.toFixed(0)}%</span>
                            </div>
                            <div className="h-2 w-full bg-slate-950/50 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-1000 ease-out ${spentPercentage > 90 ? 'bg-red-500' : spentPercentage > 75 ? 'bg-orange-400' : 'bg-blue-400'}`}
                                    style={{ width: `${spentPercentage}%` }}
                                ></div>
                            </div>
                            <div className="flex justify-between mt-2 text-[10px] font-bold text-indigo-300/70 tracking-wider">
                                <span>0</span>
                                <span>{totalBudget.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-rose-50 dark:bg-rose-900/20 p-5 rounded-2xl text-center border border-rose-100 dark:border-rose-900/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 text-rose-900 dark:text-rose-100">
                        <MinusCircle className="w-24 h-24 -mr-10 -mt-8" />
                    </div>
                    <h4 className="text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400 mb-1 relative z-10">Outcome</h4>
                    <div className="text-3xl font-black tracking-tight text-rose-600 dark:text-rose-300 relative z-10">
                        {outcomeTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-lg font-normal opacity-70">THB</span>
                    </div>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-5 rounded-2xl text-center border border-emerald-100 dark:border-emerald-900/50 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 text-emerald-900 dark:text-emerald-100">
                        <PlusCircle className="w-24 h-24 -mr-10 -mt-8" />
                    </div>
                    <div className="flex justify-center items-center gap-2 mb-1 relative z-10 w-full">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-600/80 dark:text-emerald-400">Income</h4>
                        <button
                            onClick={() => setIsIncomeVisible(!isIncomeVisible)}
                            className="p-1 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-800/50 text-emerald-600 dark:text-emerald-400 opacity-60 hover:opacity-100 transition-all"
                            title={isIncomeVisible ? "Hide Income" : "Show Income"}
                        >
                            {isIncomeVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                    </div>
                    <div className="text-3xl font-black tracking-tight text-emerald-700 dark:text-emerald-300 relative z-10">
                        {isIncomeVisible
                            ? incomeTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                            : '****'
                        }
                        <span className="text-lg font-normal opacity-70 ml-1">THB</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Form Column */}
                <div className="md:col-span-1">
                    <Card title={editingId ? "Edit Transaction" : "Log Transaction"}>
                        <form onSubmit={handleAddExpense} className="space-y-5">

                            {/* Type Toggle */}
                            <div className="flex p-1 bg-slate-100 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, type: 'expense' })}
                                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${formData.type === 'expense' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                                >
                                    <MinusCircle className={`w-4 h-4 ${formData.type === 'expense' ? 'text-red-500' : ''}`} /> Expense
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, type: 'income' })}
                                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${formData.type === 'income' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                                >
                                    <PlusCircle className={`w-4 h-4 ${formData.type === 'income' ? 'text-emerald-500' : ''}`} /> Income
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    {formData.type === 'income' ? 'Source / Description' : 'Description'}
                                </label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 dark:text-white"
                                    placeholder={formData.type === 'income' ? 'e.g., Salary, Bonus' : 'e.g., Lunch at Mall'}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Amount (THB)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">฿</span>
                                    <input
                                        type="number" step="0.01" min="0" required
                                        className="w-full pl-8 pr-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 dark:text-white"
                                        placeholder="0.00"
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        onWheel={(e) => e.target.blur()}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-6">
                                <div className="w-1/2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Date</label>
                                    <input
                                        type="date" required
                                        className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 dark:text-white"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    />
                                </div>
                                <div className="w-1/3 md:w-[45%]">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Time</label>
                                    <input
                                        type="time" required
                                        lang="en-GB"
                                        className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 dark:text-white ps-2 [&::-webkit-calendar-picker-indicator]:opacity-50"
                                        value={formData.time}
                                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    />
                                </div>
                            </div>

                            {formData.type === 'expense' && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                                    <div className="relative">
                                        <select
                                            className="w-full pl-10 pr-4 py-2.5 appearance-none border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 dark:text-white truncate"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        >
                                            {CATEGORIES.map(cat => (
                                                <option key={cat.id} value={cat.id} className="truncate">{cat.label}</option>
                                            ))}
                                        </select>
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                            {(() => {
                                                const SelectedIcon = CATEGORIES.find(c => c.id === formData.category)?.icon || Box;
                                                return <SelectedIcon className="w-5 h-5" />;
                                            })()}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Optional Note</label>
                                <textarea
                                    className="w-full px-4 py-2.5 border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 dark:text-white resize-none"
                                    placeholder="Add any extra details..."
                                    rows="2"
                                    value={formData.note}
                                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                ></textarea>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className={`flex-1 py-3 px-4 font-bold rounded-xl transition-colors shadow-sm active:scale-[0.98] text-white
                                        ${formData.type === 'income'
                                            ? 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                                            : 'bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500'
                                        }`}
                                >
                                    {editingId ? "Update Transaction" : `Add ${formData.type === 'income' ? 'Income' : 'Expense'}`}
                                </button>
                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={cancelEdit}
                                        className="py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold rounded-xl transition-colors active:scale-[0.98] flex items-center justify-center"
                                        title="Cancel Edit"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </form>
                    </Card>
                </div>

                {/* List Column */}
                <div className="md:col-span-2">
                    <Card title="Recent Transactions" className="h-full">
                        <div className="flex flex-col gap-3 max-h-[550px] overflow-y-auto pr-2 custom-scrollbar">
                            {expenses.length === 0 ? (
                                <div className="text-center py-12 flex flex-col items-center justify-center opacity-50">
                                    <Receipt className="w-16 h-16 mb-4 text-slate-400" />
                                    <p className="text-slate-500 text-lg font-medium">No transactions yet</p>
                                </div>
                            ) : (
                                expenses.map(exp => {
                                    const categoryInfo = CATEGORIES.find(c => c.id === exp.category) || CATEGORIES[CATEGORIES.length - 1];
                                    const Icon = categoryInfo.icon;
                                    const isIncome = exp.type === 'income';
                                    return (
                                        <div key={exp.id} className="group flex justify-between items-center p-3.5 bg-white dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/50 rounded-xl hover:shadow-md hover:border-blue-100 dark:hover:border-blue-900/50 transition-all">
                                            <div className="flex items-center gap-2 sm:gap-4">
                                                <div className={`hidden sm:flex w-12 h-12 items-center justify-center rounded-xl transition-colors
                                                    ${isIncome
                                                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/40'
                                                        : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 group-hover:bg-blue-50 group-hover:text-blue-500 dark:group-hover:bg-blue-900/30 dark:group-hover:text-blue-400'
                                                    }`}
                                                >
                                                    <Icon className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold text-slate-800 dark:text-slate-200">{exp.description}</h4>
                                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 font-medium tracking-wide mt-0.5">
                                                        <span className="whitespace-nowrap">{new Date(exp.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                        {exp.time && (
                                                            <div className="flex items-center gap-2 whitespace-nowrap">
                                                                <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                                                                <span className="text-[10px] uppercase font-bold text-slate-400/80">
                                                                    {exp.time.substring(0, 5)}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {exp.note && <p className="text-xs text-slate-500 italic mt-1 line-clamp-1">{exp.note}</p>}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 sm:gap-2">
                                                {deleteConfirmId === exp.id ? (
                                                    <div className="flex items-center gap-2 animate-fade-in pl-2 sm:pl-4">
                                                        <span className="text-xs font-bold text-red-500 mr-1 hidden sm:inline-block">Delete?</span>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteExpense(exp.id); }}
                                                            className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                                                        >
                                                            Yes
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(null); }}
                                                            className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg transition-colors"
                                                        >
                                                            No
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className={`font-bold tracking-tight mr-1 sm:mr-3 text-sm sm:text-base ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-white'}`}>
                                                            {isIncome ? '+' : '-'} ฿{exp.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                        </div>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleEditExpense(exp); }}
                                                            className="text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 p-1.5 sm:p-2 rounded-lg transition-all"
                                                            title="Edit"
                                                        >
                                                            <Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(exp.id); }}
                                                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 sm:p-2 rounded-lg transition-all"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </Card>
                </div>

            </div>
        </div>
    );
}
