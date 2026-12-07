import React from 'react';
import { Link } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types/dashboard';

interface DashboardPageHeaderProps {
    title: string;
    description?: string;
    breadcrumbs?: BreadcrumbItem[];
    actions?: React.ReactNode;
}

export default function DashboardPageHeader({
    title,
    description,
    breadcrumbs = [],
    actions,
}: DashboardPageHeaderProps) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
                {breadcrumbs.length > 0 && (
                    <nav className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                        {breadcrumbs.map((item, idx) => (
                            <React.Fragment key={item.label}>
                                {idx > 0 && <span>/</span>}
                                {item.href ? (
                                    <Link href={item.href} className="hover:text-brand-600 dark:hover:text-brand-400">
                                        {item.label}
                                    </Link>
                                ) : (
                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                        {item.label}
                                    </span>
                                )}
                            </React.Fragment>
                        ))}
                    </nav>
                )}
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
                    {title}
                </h1>
                {description && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{description}</p>
                )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
        </div>
    );
}
