import { Link } from '@inertiajs/react';
import type { EducationLevelSummary, FacilityItem } from '@/types/school';

interface PortalHighlightSectionProps {
    levels: EducationLevelSummary[];
    facilities: FacilityItem[];
}

export default function PortalHighlightSection({
    levels,
    facilities,
}: PortalHighlightSectionProps) {
    const cards = [
        ...levels.map((level) => ({
            key: `lvl-${level.id}`,
            href: `/jenjang/${level.slug}`,
            label: `Jenjang ${level.code.toUpperCase()}`,
            labelColor: 'text-blue-400',
            title: level.name,
            description: level.tagline ?? 'Pembelajaran aktif berkarakter kepemimpinan.',
        })),
        ...facilities.slice(0, Math.max(0, 4 - levels.length)).map((facility) => ({
            key: `fac-${facility.id}`,
            href: '/fasilitas',
            label: facility.category,
            labelColor: 'text-cyan-400',
            title: facility.name,
            description: facility.short_description ?? 'Fasilitas penunjang pembelajaran modern.',
        })),
    ].slice(0, 4);

    if (cards.length === 0) {
        return null;
    }

    return (
        <section className="relative z-10 -mt-6 mb-20 px-6">
            <div className="container mx-auto max-w-10xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {cards.map((card) => (
                        <Link
                            key={card.key}
                            href={card.href}
                            className="rounded-[2rem] overflow-hidden shadow-2xl shadow-slate-400/30 dark:shadow-black/50 hover:-translate-y-2 transition-all duration-300 flex flex-col group border-[3px] border-slate-300 dark:border-slate-700 bg-slate-900"
                        >
                            <div className="p-7 flex-1 flex flex-col">
                                <span className={`text-[11px] font-bold ${card.labelColor} mb-3 uppercase tracking-widest`}>
                                    {card.label}
                                </span>
                                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-300 transition-colors">
                                    {card.title}
                                </h3>
                                <p className="text-slate-300 text-sm leading-relaxed">
                                    {card.description}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
