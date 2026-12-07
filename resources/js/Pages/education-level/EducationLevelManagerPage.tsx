import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import StatusPill from '@/components/pills/StatusPill';
import type { EducationLevelDetail } from '@/types/school';

interface EducationLevelManagerProps {
    levels: EducationLevelDetail[];
}

export default function EducationLevelManagerPage({ levels }: EducationLevelManagerProps) {
    return (
        <AdminLayout>
            <Head title="Manajemen Jenjang Pendidikan" />

            <DashboardPageHeader
                title="Jenjang Pendidikan Unit"
                description="Kelola sambutan Kepala Sekolah, 3 Fondasi, dan tab informasi per jenjang aktif."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Jenjang' }]}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {levels.map((level) => (
                    <div
                        key={level.id}
                        className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 shadow-soft flex flex-col justify-between gap-4"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-extrabold uppercase">
                                    {level.code}
                                </span>
                                <StatusPill
                                    label={level.is_active ? 'Aktif' : 'Nonaktif'}
                                    tone={level.is_active ? 'emerald' : 'neutral'}
                                />
                            </div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                {level.name}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                {level.tagline}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-3">
                                {level.sections_count ?? 0} tab konten aktif
                            </p>
                        </div>

                        <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-surface-700">
                            <Link
                                href={`/admin/jenjang/${level.id}/edit`}
                                className="flex-1 text-center px-3 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                            >
                                Kelola Konten
                            </Link>
                            <Link
                                href={`/jenjang/${level.slug}`}
                                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-surface-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-surface-700"
                            >
                                Lihat
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </AdminLayout>
    );
}
