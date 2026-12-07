import React from 'react';
import { cn } from '@/lib/cn';

export type AlertBannerVariant = 'info' | 'warning' | 'success' | 'danger';

interface AlertBannerProps {
    variant?: AlertBannerVariant;
    title: string;
    message?: string;
    action?: React.ReactNode;
    className?: string;
}

const VARIANT_CLASSES: Record<AlertBannerVariant, string> = {
    info: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200',
    warning: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200',
    success: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200',
    danger: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200',
};

const ICON_MAP: Record<AlertBannerVariant, string> = {
    info: 'ph-duotone ph-info',
    warning: 'ph-duotone ph-warning',
    success: 'ph-duotone ph-check-circle',
    danger: 'ph-duotone ph-warning-circle',
};

export default function AlertBanner({
    variant = 'info',
    title,
    message,
    action,
    className,
}: AlertBannerProps) {
    return (
        <div
            className={cn(
                'rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3',
                VARIANT_CLASSES[variant],
                className
            )}
        >
            <div className="flex items-start gap-3">
                <i className={cn(ICON_MAP[variant], 'text-xl shrink-0 mt-0.5')} />
                <div>
                    <p className="text-sm font-semibold">{title}</p>
                    {message && <p className="text-xs opacity-90 mt-0.5">{message}</p>}
                </div>
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
