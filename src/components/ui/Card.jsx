import React from 'react';

export default function Card({ title, action, children, className = '' }) {
    return (
        <div className={`p-6 rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 bg-white/80 backdrop-blur-xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:bg-slate-900/60 dark:border-slate-800/80 dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.6)] ${className}`}>
            {(title || action) && (
                <div className="flex justify-between items-center border-b pb-3 mb-5 border-slate-100 dark:border-slate-800">
                    {title && (
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                            {title}
                        </h2>
                    )}
                    {action && <div>{action}</div>}
                </div>
            )}
            <div>
                {children}
            </div>
        </div>
    );
}
