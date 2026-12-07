import { Head, Link, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import type { FacilityItem, SharedInertiaProps } from '@/types/school';

interface UnitAboutProps {
    vision: string;
    mission: string[];
    facilities: FacilityItem[];
}

export default function UnitAboutPage({ vision, mission, facilities }: UnitAboutProps) {
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;
    const levels = props.activeLevels ?? [];

    return (
        <PublicLayout>
            <Head title={`Profil & Visi - ${activeUnit?.name ?? 'Avicenna'}`} />

            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-6 max-w-6xl space-y-16">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold mb-4">
                            Profil Unit Sekolah
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">
                            {activeUnit?.name}
                        </h1>
                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mt-4 leading-relaxed">
                            {activeUnit?.tagline}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 shadow-soft">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Visi Sekolah</h2>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{vision}</p>
                        </div>

                        <div className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 shadow-soft">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Misi Sekolah</h2>
                            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                                {mission.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0 mt-1.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                            Jenjang Pendidikan Tersedia
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {levels.map((level) => (
                                <div
                                    key={level.id}
                                    id={`jenjang-${level.code}`}
                                    className="rounded-2xl bg-slate-900 text-white p-6 border border-slate-700"
                                >
                                    <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                                        {level.code.toUpperCase()}
                                    </span>
                                    <h3 className="text-lg font-bold mt-2">{level.name}</h3>
                                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                                        {level.tagline}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {facilities.length > 0 && (
                        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    Sarana & Fasilitas ({facilities.length})
                                </h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Jelajahi ruang belajar dan fasilitas pendukung di {activeUnit?.name}.
                                </p>
                            </div>
                            <Link
                                href="/fasilitas"
                                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-slate-900 dark:hover:bg-white dark:hover:text-slate-900 text-white text-sm font-semibold transition-colors"
                            >
                                Lihat Semua Fasilitas
                            </Link>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
