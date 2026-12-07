import { Link } from '@inertiajs/react';
import type { SchoolUnit } from '@/types/school';

interface PpdbCtaSectionProps {
    unit: SchoolUnit | null;
    academicYear: string;
}

export default function PpdbCtaSection({ unit, academicYear }: PpdbCtaSectionProps) {
    return (
        <section id="ppdb" className="py-20">
            <div className="container mx-auto px-6 max-w-10xl">
                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-10 lg:p-16 text-center text-white relative overflow-hidden shadow-2xl shadow-blue-900/20">
                    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-white opacity-10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-cyan-400 opacity-20 rounded-full blur-3xl" />

                    <div className="relative z-10 max-w-3xl mx-auto">
                        <h2 className="text-3xl lg:text-5xl font-bold mb-6">
                            Penerimaan Peserta Didik Baru
                        </h2>
                        <p className="text-blue-100 text-lg lg:text-xl mb-10 leading-relaxed">
                            Informasi Pendaftaran {unit?.name ?? 'Avicenna Leadership School'} Tahun Pelajaran{' '}
                            {academicYear}. Mari bergabung mewujudkan generasi pemimpin berprestasi.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <a
                                href={unit?.ppdb_portal_url ?? 'https://ppdb.sekolah-avicenna.sch.id/'}
                                target="_blank"
                                rel="noreferrer"
                                className="px-8 py-4 bg-white text-blue-700 hover:bg-amber-400 hover:text-slate-950 rounded-2xl font-bold text-lg hover:shadow-xl hover:scale-105 transition-all w-full sm:w-auto"
                            >
                                Menuju PPDB Online
                            </a>
                            <Link
                                href="/kontak"
                                className="px-8 py-4 bg-transparent border-2 border-white/50 hover:bg-white hover:text-blue-700 hover:border-white text-white rounded-2xl font-bold text-lg transition-all w-full sm:w-auto"
                            >
                                Konsultasi Pendaftaran
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
