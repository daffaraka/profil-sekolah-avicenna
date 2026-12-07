import { cn } from '@/lib/cn';

type PillTone = 'neutral' | 'blue' | 'amber' | 'emerald' | 'rose' | 'indigo';

interface StatusPillProps {
    label: string;
    tone?: PillTone;
    withDot?: boolean;
}

const PILL_STYLES: Record<PillTone, { wrap: string; dot: string }> = {
    neutral: {
        wrap: 'bg-slate-100 dark:bg-surface-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-surface-600',
        dot: 'bg-slate-500',
    },
    blue: {
        wrap: 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30',
        dot: 'bg-blue-500',
    },
    amber: {
        wrap: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
        dot: 'bg-amber-500',
    },
    emerald: {
        wrap: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
        dot: 'bg-emerald-500',
    },
    rose: {
        wrap: 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30',
        dot: 'bg-rose-500',
    },
    indigo: {
        wrap: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30',
        dot: 'bg-indigo-500',
    },
};

export default function StatusPill({
    label,
    tone = 'neutral',
    withDot = true,
}: StatusPillProps) {
    const style = PILL_STYLES[tone];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold border whitespace-nowrap',
                style.wrap
            )}
        >
            {withDot && <span className={cn('w-1.5 h-1.5 rounded-full', style.dot)} />}
            <span>{label}</span>
        </span>
    );
}
