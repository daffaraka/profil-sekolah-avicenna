import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import type { FacilityItem, SharedInertiaProps } from '@/types/school';

interface FacilityCatalogProps {
    facilities: FacilityItem[];
}

export default function FacilityCatalogPage({ facilities }: FacilityCatalogProps) {
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;

    return (
        <PublicLayout>
            <Head title={`Fasilitas Sekolah - ${activeUnit?.name ?? 'Avicenna'}`} />

            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-6 max-w-6xl space-y-12">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold mb-4">
                            Sarana & Prasarana
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">
                            Fasilitas {activeUnit?.name}
                        </h1>
                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mt-3">
                            Lingkungan belajar modern yang mendukung eksplorasi akademik, sains, dan kepemimpinan.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {facilities.map((facility) => (
                            <article
                                key={facility.id}
                                className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-soft flex flex-col"
                            >
                                {facility.cover_image_url ? (
                                    <img
                                        src={facility.cover_image_url}
                                        alt={facility.name}
                                        className="h-48 w-full object-cover"
                                    />
                                ) : (
                                    <div className="h-40 bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white">
                                        <i className="ph-duotone ph-buildings text-5xl opacity-80" />
                                    </div>
                                )}
                                <div className="p-6 flex-1 flex flex-col">
                                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                        {facility.category}
                                    </span>
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1.5">
                                        {facility.name}
                                    </h2>
                                    {facility.short_description && (
                                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                                            {facility.short_description}
                                        </p>
                                    )}
                                    {facility.description_html && (
                                        <div
                                            className="mt-3 text-xs text-slate-500 dark:text-slate-400 prose prose-sm dark:prose-invert max-w-none"
                                            dangerouslySetInnerHTML={{ __html: facility.description_html }}
                                        />
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
