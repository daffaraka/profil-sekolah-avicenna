import React from 'react';
import { cn } from '@/lib/cn';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    helper?: string;
}

export default function FormInput({
    label,
    error,
    helper,
    id,
    className,
    ...rest
}: FormInputProps) {
    const inputId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    return (
        <div className="space-y-1.5">
            <label
                htmlFor={inputId}
                className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
                {label}
            </label>
            <input
                id={inputId}
                className={cn(
                    'w-full rounded-lg border bg-white dark:bg-surface-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/40',
                    error
                        ? 'border-rose-500 focus:border-rose-500'
                        : 'border-slate-300 dark:border-surface-700 focus:border-brand-500',
                    className
                )}
                {...rest}
            />
            {helper && !error && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{helper}</p>
            )}
            {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        </div>
    );
}
