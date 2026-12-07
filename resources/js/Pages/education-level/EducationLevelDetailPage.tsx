import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { cn } from '@/lib/cn';
import type { EducationLevelDetail, PpdbBrochureItem, SharedInertiaProps } from '@/types/school';

interface EducationLevelDetailProps {
    level: EducationLevelDetail;
    brochures: PpdbBrochureItem[];
}

export default function EducationLevelDetailPage({ level, brochures }: EducationLevelDetailProps) {
    const { props } = usePage<SharedInertiaProps>();
    const sections = level.sections ?? [];
    const [activeKey, setActiveKey] = useState(sections[0]?.section_key ?? '');
    const currentSection = sections.find((s) => s.section_key === activeKey) ?? sections[0];

    return (
        <PublicLayout>
            <Head title={level.meta_title || `${level.name} - ${props.activeUnit?.name ?? 'Avicenna'}`} />

            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-6 max-w-6xl space-y-16">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold mb-4 uppercase">
                            Jenjang {level.code}
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">
                            {level.name}
                        </h1>
                        {level.tagline && (
                            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mt-4 leading-relaxed">
                                {level.tagline}
                            </p>
                        )}
                    </div>

                    {level.foundations_json && level.foundations_json.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {level.foundations_json.map((f, idx) => (
                                <div
                                    key={idx}
                                    className="rounded-3xl bg-slate-900 text-white p-7 border border-slate-700 shadow-xl"
                                >
                                    <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                                        Fondasi 0{idx + 1}
                                    </span>
                                    <h2 className="text-xl font-bold mt-2 mb-2">{f.title}</h2>
                                    <p className="text-sm text-slate-300 leading-relaxed">{f.description}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {(level.principal_name || level.principal_greeting_html) && (
                        <div className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 shadow-soft grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                            <div className="md:col-span-4">
                                {level.principal_photo?.url ? (
                                    <img
                                        src={level.principal_photo.url}
                                        alt={level.principal_name ?? level.name}
                                        className="w-full h-64 object-cover rounded-2xl"
                                    />
                                ) : (
                                    <div className="h-56 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white">
                                        <i className="ph-duotone ph-user-circle text-6xl opacity-80" />
                                    </div>
                                )}
                            </div>
                            <div className="md:col-span-8 space-y-3">
                                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                    Sambutan Kepala Sekolah
                                </span>
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                    {level.principal_name}
                                </h2>
                                {level.principal_greeting_html && (
                                    <div
                                        className="prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-slate-300"
                                        dangerouslySetInnerHTML={{ __html: level.principal_greeting_html }}
                                    />
                                )}
                            </div>
                        </div>
                    )}

                    {sections.length > 0 && (
                        <div className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-soft space-y-6">
                            <div className="flex flex-wrap gap-2">
                                {sections.map((sec) => (
                                    <button
                                        key={sec.section_key}
                                        type="button"
                                        onClick={() => setActiveKey(sec.section_key)}
                                        className={cn(
                                            'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors',
                                            currentSection?.section_key === sec.section_key
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-900 hover:text-white'
                                        )}
                                    >
                                        {sec.title}
                                    </button>
                                ))}
                            </div>

                            {currentSection && (
                                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                                        {currentSection.title}
                                    </h3>
                                    <div
                                        className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300"
                                        dangerouslySetInnerHTML={{ __html: currentSection.content_html ?? '' }}
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {brochures.length > 0 && (
                        <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h2 className="text-2xl font-bold">{brochures[0].title}</h2>
                                <p className="text-blue-100 text-sm mt-1">
                                    Unduh informasi biaya, jadwal observasi, dan program unggulan {level.name}.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3 shrink-0">
                                <a
                                    href={`/ppdb/brosur/${brochures[0].id}/download`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-5 py-3 rounded-xl bg-white text-blue-700 font-bold text-sm"
                                >
                                    Unduh Brosur
                                </a>
                                <Link
                                    href="/kontak"
                                    className="px-5 py-3 rounded-xl border border-white/40 text-white font-bold text-sm hover:bg-white hover:text-blue-700 transition-colors"
                                >
                                    Tanya Admisi
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
