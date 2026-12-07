import { useState } from 'react';
import { cn } from '@/lib/cn';

export interface BranchItem {
    id: number;
    code: string;
    name: string;
    subdomain: string;
    domain_full: string;
    address: string | null;
    phone: string | null;
    email: string | null;
    active_education_levels?: Array<{ id: number; code: string; name: string }>;
}

interface UnitBranchSectionProps {
    branches: BranchItem[];
    activeUnitId: number | null;
}

export default function UnitBranchSection({
    branches,
    activeUnitId,
}: UnitBranchSectionProps) {
    const initialIndex = Math.max(
        0,
        branches.findIndex((b) => b.id === activeUnitId)
    );
    const [selectedIdx, setSelectedIdx] = useState(initialIndex);

    const current = branches[selectedIdx] ?? branches[0];
    if (!current) {
        return null;
    }

    const levelsLabel =
        current.active_education_levels?.map((l) => l.code.toUpperCase()).join(' - ') || '-';

    return (
        <section id="cabang" className="py-20 bg-slate-100 dark:bg-slate-800/50">
            <div className="container mx-auto px-6 max-w-10xl">
                <div className="text-center mb-14">
                    <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                        Jaringan Unit Sekolah Avicenna
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                        Tiga lokasi strategis dengan fasilitas lengkap yang siap mendidik calon pemimpin masa depan.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[1.5rem] overflow-hidden shadow-2xl">
                    <div className="lg:col-span-8 bg-white dark:bg-slate-800 p-8 lg:p-12 flex flex-col justify-between">
                        <div>
                            <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-blue-900 p-8 mb-8 text-white">
                                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-blue-200 text-xs font-semibold mb-3">
                                    {levelsLabel}
                                </span>
                                <h3 className="text-2xl sm:text-3xl font-bold mb-2">{current.name}</h3>
                                <p className="text-sm text-blue-100">https://{current.domain_full}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex items-start gap-4 text-slate-700 dark:text-slate-300">
                                    <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
                                        <i className="ph ph-map-pin text-xl" />
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                            Alamat
                                        </h4>
                                        <p className="text-sm font-medium">{current.address}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-4 text-slate-700 dark:text-slate-300">
                                        <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
                                            <i className="ph ph-envelope text-xl" />
                                        </div>
                                        <p className="text-sm font-medium break-all">{current.email}</p>
                                    </div>
                                    <div className="flex items-center gap-4 text-slate-700 dark:text-slate-300">
                                        <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
                                            <i className="ph ph-phone text-xl" />
                                        </div>
                                        <p className="text-sm font-medium">{current.phone}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                            <a
                                href={`https://${current.domain_full}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-slate-900 dark:hover:bg-white dark:hover:text-slate-900 text-white rounded-xl font-bold transition-colors shadow-lg shadow-blue-600/30"
                            >
                                Kunjungi Unit
                            </a>
                        </div>
                    </div>

                    <div className="lg:col-span-4 bg-blue-800 p-8 lg:p-10 flex flex-col justify-center">
                        <h3 className="text-xl font-bold text-white mb-6">Pilih Unit Sekolah</h3>
                        <div className="flex flex-col gap-3.5">
                            {branches.map((branch, idx) => (
                                <button
                                    key={branch.id}
                                    type="button"
                                    onClick={() => setSelectedIdx(idx)}
                                    className={cn(
                                        'w-full text-left p-5 rounded-2xl transition-all duration-300 flex items-center justify-between',
                                        selectedIdx === idx
                                            ? 'bg-white text-blue-700 shadow-xl'
                                            : 'bg-blue-900/50 hover:bg-amber-400 hover:text-slate-950 hover:border-amber-400 text-blue-100 border border-blue-500/40'
                                    )}
                                >
                                    <span className="text-base font-bold">{branch.name}</span>
                                    <i className="ph ph-caret-right text-lg" />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
