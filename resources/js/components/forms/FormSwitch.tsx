import { cn } from '@/lib/cn';

interface FormSwitchProps {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

export default function FormSwitch({
    label,
    description,
    checked,
    onChange,
}: FormSwitchProps) {
    return (
        <label className="flex items-center justify-between gap-4 cursor-pointer py-1">
            <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</p>
                {description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
                )}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(!checked)}
                className={cn(
                    'relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/50',
                    checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-surface-700'
                )}
            >
                <span
                    className={cn(
                        'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform',
                        checked ? 'translate-x-5' : 'translate-x-0'
                    )}
                />
            </button>
        </label>
    );
}
