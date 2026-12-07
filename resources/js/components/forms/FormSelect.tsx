import React from 'react';
import { cn } from '@/lib/cn';

interface SelectOption {
    value: string | number;
    label: string;
}

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    options: SelectOption[];
    placeholder?: string;
    error?: string;
}

export default function FormSelect({
    label,
    options,
    placeholder,
    error,
    id,
    className,
    ...rest
}: FormSelectProps) {
    const selectId = id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    return (
        <div className="space-y-1.5">
            <label
                htmlFor={selectId}
                className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
                {label}
            </label>
            <select
                id={selectId}
                className={cn(
                    'w-full rounded-lg border bg-white dark:bg-surface-900 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/40',
                    error
                        ? 'border-rose-500 focus:border-rose-500'
                        : 'border-slate-300 dark:border-surface-700 focus:border-brand-500',
                    className
                )}
                {...rest}
            >
                {placeholder && <option value="">{placeholder}</option>}
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        </div>
    );
}
