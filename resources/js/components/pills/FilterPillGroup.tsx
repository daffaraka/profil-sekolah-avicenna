import { cn } from '@/lib/cn';
import type { FilterPillOption } from '@/types/dashboard';

interface FilterPillGroupProps {
    options: FilterPillOption[];
    value: string;
    onChange: (value: string) => void;
}

export default function FilterPillGroup({
    options,
    value,
    onChange,
}: FilterPillGroupProps) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            {options.map((opt) => {
                const active = opt.value === value;
                return (
                    <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChange(opt.value)}
                        className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                            active
                                ? 'bg-brand-600 text-white border-brand-600'
                                : 'bg-white dark:bg-surface-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-surface-700 hover:bg-slate-50 dark:hover:bg-surface-700'
                        )}
                    >
                        <span>{opt.label}</span>
                        {opt.count !== undefined && (
                            <span
                                className={cn(
                                    'px-1.5 py-0.5 rounded-md text-[10px]',
                                    active
                                        ? 'bg-white/20 text-white'
                                        : 'bg-slate-100 dark:bg-surface-700 text-slate-600 dark:text-slate-300'
                                )}
                            >
                                {opt.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
