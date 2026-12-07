import { cn } from '@/lib/cn';

type StatTone = 'brand' | 'amber' | 'emerald' | 'indigo';

interface StatCardProps {
    label: string;
    value: string | number;
    icon: string;
    tone?: StatTone;
    helper?: string;
}

const TONE_MAP: Record<StatTone, { bg: string; text: string; orb: string }> = {
    brand: {
        bg: 'bg-brand-50 dark:bg-brand-500/15',
        text: 'text-brand-600 dark:text-brand-400',
        orb: 'bg-brand-50 dark:bg-brand-500/10',
    },
    amber: {
        bg: 'bg-amber-50 dark:bg-amber-500/15',
        text: 'text-amber-600 dark:text-amber-400',
        orb: 'bg-amber-50 dark:bg-amber-500/10',
    },
    emerald: {
        bg: 'bg-emerald-50 dark:bg-emerald-500/15',
        text: 'text-emerald-600 dark:text-emerald-400',
        orb: 'bg-emerald-50 dark:bg-emerald-500/10',
    },
    indigo: {
        bg: 'bg-indigo-50 dark:bg-indigo-500/15',
        text: 'text-indigo-600 dark:text-indigo-400',
        orb: 'bg-indigo-50 dark:bg-indigo-500/10',
    },
};

export default function StatCard({
    label,
    value,
    icon,
    tone = 'brand',
    helper,
}: StatCardProps) {
    const palette = TONE_MAP[tone];

    return (
        <div className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200/80 dark:border-surface-700 p-5 shadow-soft relative overflow-hidden group">
            <div
                className={cn(
                    'absolute -top-5 -right-5 w-24 h-24 rounded-full opacity-60 group-hover:scale-125 transition-transform duration-500',
                    palette.orb
                )}
            />
            <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                        {label}
                    </p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                        {value}
                    </p>
                    {helper && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{helper}</p>
                    )}
                </div>
                <div
                    className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center shrink-0',
                        palette.bg,
                        palette.text
                    )}
                >
                    <i className={cn(icon, 'text-xl')} />
                </div>
            </div>
        </div>
    );
}
