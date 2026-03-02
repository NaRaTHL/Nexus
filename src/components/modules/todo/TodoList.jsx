import React, { useState, useMemo } from 'react';
import Card from '../../ui/Card';
import useLocalStorage from '../../../hooks/useLocalStorage';
import { Calendar, Trash2, Check, Pencil, Plus, ListTodo } from 'lucide-react';

export default function TodoList() {
    const [tasks, setTasks] = useLocalStorage('utility_todos', []);
    const [filter, setFilter] = useState('all'); // all, pending, completed
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialFormState = {
        text: '',
        priority: 'medium',
        deadline: ''
    };

    const [newTask, setNewTask] = useState(initialFormState);

    const handleSaveTask = (e) => {
        e.preventDefault();
        if (!newTask.text.trim()) return;

        if (editingId) {
            setTasks(prev => prev.map(task =>
                task.id === editingId ? {
                    ...task,
                    text: newTask.text.trim(),
                    priority: newTask.priority,
                    deadline: newTask.deadline
                } : task
            ));
            setEditingId(null);
        } else {
            const task = {
                id: Date.now().toString(),
                text: newTask.text.trim(),
                priority: newTask.priority,
                deadline: newTask.deadline,
                completed: false,
                createdAt: new Date().toISOString()
            };
            setTasks(prev => [task, ...prev]);
        }

        setNewTask(initialFormState);
        setShowForm(false);
    };

    const handleEditTask = (task) => {
        setNewTask({
            text: task.text,
            priority: task.priority,
            deadline: task.deadline || ''
        });
        setEditingId(task.id);
        setShowForm(true);
    };

    const toggleTask = (id) => {
        setTasks(prev => prev.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        ));
    };

    const deleteTask = (id) => {
        setTasks(prev => prev.filter(task => task.id !== id));
    };

    const filteredTasks = useMemo(() => {
        let result = tasks;
        if (filter === 'pending') result = tasks.filter(t => !t.completed);
        if (filter === 'completed') result = tasks.filter(t => t.completed);

        return result.sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;

            const priorityWeight = { high: 3, medium: 2, low: 1 };
            if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
                return priorityWeight[b.priority] - priorityWeight[a.priority];
            }

            if (a.deadline && b.deadline) return new Date(a.deadline) - new Date(b.deadline);
            if (a.deadline) return -1;
            if (b.deadline) return 1;

            return new Date(b.createdAt) - new Date(a.createdAt);
        });
    }, [tasks, filter]);

    const PriorityIndicator = ({ level }) => {
        if (level === 'high') return <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" title="High Priority"></span>;
        if (level === 'medium') return <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" title="Medium Priority"></span>;
        if (level === 'low') return <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" title="Low Priority"></span>;
        return null;
    };

    const stats = {
        total: tasks.length,
        completed: tasks.filter(t => t.completed).length,
        pending: tasks.filter(t => !t.completed).length
    };

    const progressPercent = stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

    return (
        <div className="flex flex-col gap-6 animate-fade-in pb-8">

            {/* Stats Header */}
            <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)]">

                {/* Progress Circle (Tailwind Implementation) */}
                <div className="relative w-24 h-24 flex-shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path
                            className="text-slate-100 dark:text-slate-700/50"
                            strokeWidth="3"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                            className="text-blue-500 transition-all duration-1000 ease-out"
                            strokeWidth="3"
                            strokeDasharray={`${progressPercent}, 100`}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-black text-xl text-slate-800 dark:text-white">{progressPercent}%</span>
                    </div>
                </div>

                <div className="flex w-full items-center justify-around md:justify-start md:gap-16 flex-1">
                    <div className="text-center">
                        <h3 className="text-3xl font-black text-slate-800 dark:text-white leading-none mb-1 tracking-tight">{stats.pending}</h3>
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Pending</span>
                    </div>
                    <div className="w-px h-12 bg-slate-200 dark:bg-slate-700/50 hidden md:block"></div>
                    <div className="text-center">
                        <h3 className="text-3xl font-black text-slate-800 dark:text-white leading-none mb-1 tracking-tight">{stats.completed}</h3>
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Completed</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {/* List Card */}
                <Card
                    title="Tasks"
                    action={
                        <button
                            onClick={() => {
                                if (showForm) {
                                    setShowForm(false);
                                    setEditingId(null);
                                    setNewTask(initialFormState);
                                } else {
                                    setShowForm(true);
                                }
                            }}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-xl transition-all shadow-sm active:scale-95 border border-slate-200 dark:border-slate-700 ${showForm ? 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 border-transparent dark:border-transparent' : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 border-transparent'}`}
                        >
                            {showForm ? 'Cancel' : <><Plus className="w-4 h-4" /> Add New</>}
                        </button>
                    }
                >
                    {showForm && (
                        <form className="flex flex-col gap-4 mb-6 p-5 bg-slate-50 dark:bg-slate-900/40 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl animate-fade-in shadow-inner" onSubmit={handleSaveTask}>
                            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 tracking-wide uppercase">{editingId ? 'Edit Task' : 'Add New Task'}</h3>
                            <input
                                type="text"
                                className="w-full px-5 py-3.5 text-lg border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/60 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-blue-400 dark:focus:border-blue-500 transition-colors placeholder:text-slate-400 text-slate-800 dark:text-slate-100 font-medium"
                                placeholder="What needs to be done?"
                                value={newTask.text}
                                onChange={(e) => setNewTask({ ...newTask, text: e.target.value })}
                                required
                            />

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <select
                                        className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:outline-none focus:border-blue-400 transition-colors text-slate-700 dark:text-slate-300"
                                        value={newTask.priority}
                                        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                    >
                                        <option value="low">Low Priority</option>
                                        <option value="medium">Medium Priority</option>
                                        <option value="high">High Priority</option>
                                    </select>

                                    <div className="relative w-full sm:w-auto">
                                        <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        <input
                                            type="date"
                                            className="w-full sm:w-auto pl-9 pr-4 py-2.5 text-sm font-medium border-2 border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-400 transition-colors appearance-none"
                                            value={newTask.deadline}
                                            onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full sm:w-auto sm:ml-auto inline-flex justify-center items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-sm active:scale-95"
                                >
                                    {editingId ? 'Save Changes' : 'Save Task'}
                                </button>
                            </div>
                        </form>
                    )}
                    <div className="flex gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                        {['all', 'pending', 'completed'].map(f => (
                            <button
                                key={f}
                                className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors ${filter === f
                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400'
                                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900'
                                    }`}
                                onClick={() => setFilter(f)}
                            >
                                {f}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-col gap-2.5 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                        {filteredTasks.length === 0 ? (
                            <div className="text-center py-12 flex flex-col items-center justify-center opacity-50">
                                <ListTodo className="w-16 h-16 mb-4 text-slate-400" />
                                <p className="text-slate-500 text-lg font-medium">You're all caught up!</p>
                            </div>
                        ) : (
                            filteredTasks.map(task => (
                                <div
                                    key={task.id}
                                    className={`group flex items-start gap-4 p-3.5 bg-white dark:bg-slate-900/40 border ${task.completed
                                        ? 'border-transparent opacity-60'
                                        : 'border-slate-100 dark:border-slate-800/50 shadow-sm'
                                        } rounded-xl transition-all hover:border-blue-200 dark:hover:border-blue-900 hover:shadow-md cursor-pointer`}
                                    onClick={(e) => {
                                        // Prevent toggling if they clicked the delete button
                                        if (e.target.closest('button')) return;
                                        toggleTask(task.id);
                                    }}
                                >
                                    <div className="mt-0.5 flex-shrink-0">
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${task.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 dark:border-slate-600 group-hover:border-blue-400'}`}>
                                            {task.completed && <Check className="w-4 h-4 text-white" />}
                                        </div>
                                    </div>

                                    <div className="flex-1 flex flex-col gap-1 -mt-0.5">
                                        <span className={`text-[1.05rem] font-medium transition-colors ${task.completed ? 'text-slate-400 line-through decoration-slate-300 dark:decoration-slate-600' : 'text-slate-800 dark:text-slate-200'
                                            }`}>
                                            {task.text}
                                        </span>

                                        <div className="flex items-center gap-4 text-xs mt-1">
                                            <div className="flex items-center gap-1.5 opacity-80">
                                                <PriorityIndicator level={task.priority} />
                                                <span className="capitalize text-slate-500 font-medium">{task.priority}</span>
                                            </div>

                                            {task.deadline && (
                                                <span className={`inline-flex items-center gap-1.5 font-medium ${new Date(task.deadline) < new Date() && !task.completed
                                                    ? 'text-red-600 dark:text-red-400'
                                                    : 'text-slate-400'
                                                    }`}>
                                                    <Calendar className={`w-3.5 h-3.5 ${new Date(task.deadline) < new Date() && !task.completed ? '' : 'opacity-60'}`} />
                                                    {new Date(task.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        <button
                                            className="text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all p-2 rounded-lg"
                                            onClick={(e) => { e.stopPropagation(); handleEditTask(task); }}
                                            title="Edit task"
                                        >
                                            <Pencil className="w-5 h-5" />
                                        </button>
                                        <button
                                            className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all p-2 rounded-lg"
                                            onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                                            title="Delete task"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}
