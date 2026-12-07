import React from 'react';

interface EmptyStateProps {
    icon?: string;
    title: string;
    description?: string;
    action?: React.ReactNode;
}

export default function EmptyState({
    icon = 'ph-duotone ph-tray',
    title,
    description,
    action,
}: EmptyStateProps) {
    return (
        <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-surface-700 text-slate-400 dark:text-slate-300 flex items-center justify-center mb-3">
                <i className={`${icon} text-2xl`} />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</p>
            {description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                    {description}
                </p>
            )}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
