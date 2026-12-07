import { Head, Link, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PpdbBrochureItem, SharedInertiaProps } from '@/types/school';

interface PpdbPublicProps {
    brochures: PpdbBrochureItem[];
}

export default function PpdbPublicPage({ brochures }: PpdbPublicProps) {
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;

    return (
        <PublicLayout>
            <Head title={`PPDB & Brosur - ${activeUnit?.name ?? 'Avicenna'}`} />

            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-6 max-w-6xl space-y-12">
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 sm:p-14 text-white shadow-2xl">
                        <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-xs font-bold mb-4">
                            Tahun Pelajaran {props.siteSettings.academic_year}
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
                            Penerimaan Peserta Didik Baru {activeUnit?.name}
                        </h1>
                        <p className="text-blue-100 text-base sm:text-lg mt-4 max-w-2xl">
                            Unduh brosur informasi jenjang aktif di {activeUnit?.name} atau lanjutkan langsung ke portal pendaftaran online.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-4">
                            <a
                                href={activeUnit?.ppdb_portal_url ?? 'https://ppdb.sekolah-avicenna.sch.id/'}
                                target="_blank"
                                rel="noreferrer"
                                className="px-6 py-3.5 rounded-2xl bg-white text-blue-700 font-bold text-sm sm:text-base"
                            >
                                Daftar PPDB Online
                            </a>
                            <Link
                                href="/kontak"
                                className="px-6 py-3.5 rounded-2xl border-2 border-white/40 text-white font-bold text-sm sm:text-base hover:bg-white hover:text-blue-700 transition-colors"
                            >
                                Jadwalkan Kunjungan
                            </Link>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                            Unduhan Brosur Per Jenjang
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {brochures.map((brochure) => (
                                <div
                                    key={brochure.id}
                                    className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 shadow-soft flex flex-col justify-between gap-5"
                                >
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                            {brochure.education_level?.name ?? 'Jenjang'} · T.P {brochure.academic_year}
                                        </span>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-2">
                                            {brochure.title}
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-2">
                                            Diunduh {brochure.downloads_count} kali
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <a
                                            href={`/ppdb/brosur/${brochure.id}/download`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="flex-1 text-center px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
                                        >
                                            Unduh Brosur
                                        </a>
                                        {brochure.registration_url && (
                                            <a
                                                href={brochure.registration_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-sm font-semibold hover:bg-slate-900 hover:text-white transition-colors"
                                            >
                                                Daftar
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
