import React from 'react';
import { cn } from '@/lib/cn';

interface ChartCardProps {
    title: string;
    subtitle?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}

export default function ChartCard({
    title,
    subtitle,
    actions,
    children,
    className,
}: ChartCardProps) {
    return (
        <div
            className={cn(
                'bg-white dark:bg-surface-800 rounded-xl border border-slate-200/80 dark:border-surface-700 p-5 sm:p-6 shadow-soft flex flex-col',
                className
            )}
        >
            <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
                    )}
                </div>
                {actions && <div className="shrink-0">{actions}</div>}
            </div>
            <div className="flex-1 min-w-0">{children}</div>
        </div>
    );
}
