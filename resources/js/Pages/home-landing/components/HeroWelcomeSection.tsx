import { Link } from '@inertiajs/react';
import type { HeroSlide, SchoolUnit } from '@/types/school';

interface HeroWelcomeSectionProps {
    slide: HeroSlide | null;
    unit: SchoolUnit | null;
    heroStats: Array<{ label: string; value: string }>;
}

export default function HeroWelcomeSection({
    slide,
    unit,
    heroStats,
}: HeroWelcomeSectionProps) {
    const badge = slide?.badge_text ?? 'Indonesia Leadership School';
    const title = slide?.title ?? 'Sekolah Berkarakter';
    const highlight = slide?.highlight_text ?? 'Kepemimpinan';
    const subtitle =
        slide?.subtitle ??
        unit?.tagline ??
        'Mewujudkan sekolah berkarakter kepemimpinan, berbasis sains dan teknologi, peduli lingkungan, dan berprestasi.';

    return (
        <section className="relative pt-14 lg:pt-24 pb-20 lg:pb-28 overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[560px] bg-gradient-to-b from-blue-100 to-transparent dark:from-blue-900/20 dark:to-transparent rounded-full blur-3xl -z-10 opacity-60" />

            <div className="container mx-auto px-6 max-w-10xl text-center">
                <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium text-sm mb-8 border border-blue-100 dark:border-blue-800">
                    <span>{badge}</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 leading-tight">
                    {title}{' '}
                    {highlight && (
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                            {highlight}
                        </span>
                    )}
                </h1>

                <p className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
                    {subtitle}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <a
                        href={slide?.cta_url ?? unit?.ppdb_portal_url ?? '#ppdb'}
                        target={slide?.cta_url?.startsWith('http') ? '_blank' : undefined}
                        rel={slide?.cta_url?.startsWith('http') ? 'noreferrer' : undefined}
                        className="px-8 py-4 bg-slate-900 hover:bg-blue-600 dark:bg-white dark:text-slate-900 dark:hover:bg-blue-600 dark:hover:text-white text-white rounded-2xl font-bold text-base sm:text-lg hover:shadow-xl transition-all transform hover:-translate-y-1 inline-flex items-center justify-center"
                    >
                        <span>{slide?.cta_label ?? 'Daftar PPDB'}</span>
                    </a>

                    <Link
                        href={slide?.secondary_cta_url ?? '/kontak'}
                        className="px-8 py-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-bold text-base sm:text-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-900 hover:text-white hover:border-slate-900 dark:hover:bg-white dark:hover:text-slate-900 dark:hover:border-white transition-all inline-flex items-center justify-center"
                    >
                        <span>{slide?.secondary_cta_label ?? 'Hubungi Unit'}</span>
                    </Link>
                </div>

                {heroStats.length > 0 && (
                    <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
                        {heroStats.map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-2xl bg-white/80 dark:bg-slate-800/70 backdrop-blur border border-slate-200 dark:border-slate-700 px-5 py-4"
                            >
                                <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                                    {stat.value}
                                </p>
                                <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">
                                    {stat.label}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
