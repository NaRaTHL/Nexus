import React, { useMemo } from 'react';
import Card from '../../ui/Card';
import useLocalStorage from '../../../hooks/useLocalStorage';
import { CreditCard, PlaneTakeoff, RefreshCcw, CheckSquare } from 'lucide-react';

export default function DashboardHome() {
    // Load data from local storage
    const [expenses] = useLocalStorage('utility_expenses', []);
    const [visaDetails] = useLocalStorage('utility_visa_details', {
        type: 'Tourist Visa (TR)',
        deadline: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    });
    const [subscriptions] = useLocalStorage('utility_subscriptions', []);
    const [todos] = useLocalStorage('utility_todos', []);

    // Calculate current month's expenses
    const thisMonthTotal = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        return expenses.reduce((total, exp) => {
            const expDate = new Date(exp.date);
            const isExpense = exp.type !== 'income';
            if (isExpense && expDate.getFullYear() === currentYear && expDate.getMonth() === currentMonth) {
                return total + exp.amount;
            }
            return total;
        }, 0);
    }, [expenses]);

    // Calculate visa days remaining
    const visaTimeLeft = useMemo(() => {
        const now = new Date();
        const deadlineDate = new Date(visaDetails.deadline);
        deadlineDate.setHours(23, 59, 59, 999);
        const difference = deadlineDate - now;

        if (difference <= 0) return { expired: true, days: 0 };
        return {
            expired: false,
            days: Math.floor(difference / (1000 * 60 * 60 * 24))
        };
    }, [visaDetails.deadline]);

    // Calculate report days remaining
    const reportTimeLeft = useMemo(() => {
        const now = new Date();
        const reportDate = visaDetails.reportDate || new Date(new Date().setDate(new Date().getDate() + 90)).toISOString().split('T')[0];
        const reportDeadlineDate = new Date(reportDate);
        reportDeadlineDate.setHours(23, 59, 59, 999);
        const reportDiff = reportDeadlineDate - now;

        if (reportDiff <= 0) return { expired: true, days: 0 };
        return {
            expired: false,
            days: Math.floor(reportDiff / (1000 * 60 * 60 * 24))
        };
    }, [visaDetails.reportDate]);

    // ... (rest remains same until return statement)

    // Get active subscriptions (top 2 by cost)
    const topSubscriptions = useMemo(() => {
        return [...subscriptions].sort((a, b) => {
            // normalize to monthly cost for fair comparison
            const costA = a.cycle === 'yearly' ? a.cost / 12 : a.cost;
            const costB = b.cycle === 'yearly' ? b.cost / 12 : b.cost;
            return costB - costA;
        }).slice(0, 2);
    }, [subscriptions]);

    // Get pending tasks (up to 2 recent or high priority)
    const pendingTodos = useMemo(() => {
        return todos.filter(t => !t.completed).sort((a, b) => {
            const priorityWeight = { high: 3, medium: 2, low: 1 };
            if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
                return priorityWeight[b.priority] - priorityWeight[a.priority];
            }
            return new Date(b.createdAt) - new Date(a.createdAt);
        }).slice(0, 2);
    }, [todos]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in pb-8">

            {/* Expenses Widget */}
            <Card title={
                <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-emerald-500" />
                    <span>Expense Tracking</span>
                </div>
            }>
                <p className="text-4xl font-black tracking-tight mt-2 text-slate-800 dark:text-white">
                    {thisMonthTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xl font-normal text-slate-400">THB</span>
                </p>
                <p className="text-sm font-medium text-slate-500 mt-1 uppercase tracking-wider">Spent this month</p>
            </Card>

            {/* Visa Widget */}
            <Card title={
                <div className="flex items-center gap-2">
                    <PlaneTakeoff className="w-5 h-5 text-blue-500" />
                    <span>Visa & 90-Day Report Status</span>
                </div>
            }>
                <div className="flex justify-between items-end mt-2">
                    <div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Visa Expiry</p>
                        {visaTimeLeft.expired ? (
                            <p className="text-3xl font-black tracking-tight text-red-600 dark:text-red-400">EXPIRED</p>
                        ) : (
                            <p className="text-3xl font-black tracking-tight text-slate-800 dark:text-white">
                                {visaTimeLeft.days} <span className="text-lg font-normal text-slate-400">Days</span>
                            </p>
                        )}
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">90-Day Report</p>
                        {reportTimeLeft.expired ? (
                            <p className="text-2xl font-black tracking-tight text-orange-600 dark:text-orange-400">DUE NOW</p>
                        ) : (
                            <p className="text-2xl font-black tracking-tight text-slate-800 dark:text-white">
                                {reportTimeLeft.days} <span className="text-base font-normal text-slate-400">Days</span>
                            </p>
                        )}
                    </div>
                </div>
            </Card>

            {/* Subscriptions Widget */}
            <Card title={
                <div className="flex items-center gap-2">
                    <RefreshCcw className="w-5 h-5 text-purple-500" />
                    <span>Top Subscriptions</span>
                </div>
            }>
                {topSubscriptions.length === 0 ? (
                    <p className="text-slate-500 font-medium italic mt-2">No active subscriptions.</p>
                ) : (
                    <ul className="mt-2 space-y-3">
                        {topSubscriptions.map((sub, index) => (
                            <li key={sub.id} className={`flex justify-between items-center ${index !== topSubscriptions.length - 1 ? 'border-b border-slate-100 dark:border-slate-800/50 pb-3' : 'pt-1'}`}>
                                <span className="font-medium flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: sub.color }}></span>
                                    {sub.name}
                                </span>
                                <span className="text-slate-500 font-semibold bg-slate-100 dark:bg-slate-900 py-1 px-3 rounded-full text-sm">
                                    {sub.cost.toLocaleString(undefined, { minimumFractionDigits: 0 })} THB
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

            {/* To-Do Widget */}
            <Card title={
                <div className="flex items-center gap-2">
                    <CheckSquare className="w-5 h-5 text-orange-500" />
                    <span>Pending Tasks</span>
                </div>
            }>
                {pendingTodos.length === 0 ? (
                    <p className="text-slate-500 font-medium italic mt-2">All caught up!</p>
                ) : (
                    <ul className="mt-2 space-y-3">
                        {pendingTodos.map(task => (
                            <li key={task.id} className="flex items-start gap-3">
                                <div className={`w-5 h-5 mt-0.5 rounded-md border-2 flex-shrink-0 ${task.priority === 'high' ? 'border-red-400' : task.priority === 'medium' ? 'border-amber-400' : 'border-emerald-400'}`}></div>
                                <span className="text-slate-600 dark:text-slate-300 font-medium line-clamp-2">{task.text}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

        </div>
    );
}
