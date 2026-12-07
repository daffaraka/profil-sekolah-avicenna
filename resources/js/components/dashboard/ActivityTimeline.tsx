import { cn } from '@/lib/cn';

export interface TimelineEntry {
    id: number | string;
    title: string;
    description: string;
    meta: string;
    tone?: 'brand' | 'emerald' | 'amber' | 'rose';
}

interface ActivityTimelineProps {
    items: TimelineEntry[];
    emptyText?: string;
}

const DOT_TONES = {
    brand: 'bg-brand-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
};

export default function ActivityTimeline({
    items,
    emptyText = 'Belum ada aktivitas tercatat.',
}: ActivityTimelineProps) {
    if (items.length === 0) {
        return <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">{emptyText}</p>;
    }

    return (
        <ol className="space-y-4">
            {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                    <span
                        className={cn(
                            'w-2.5 h-2.5 rounded-full mt-1.5 shrink-0',
                            DOT_TONES[item.tone ?? 'brand']
                        )}
                    />
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {item.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                            {item.description}
                        </p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                            {item.meta}
                        </p>
                    </div>
                </li>
            ))}
        </ol>
    );
}
