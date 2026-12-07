import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import DataTable from '@/components/datatable/DataTable';
import StatusPill from '@/components/pills/StatusPill';
import ConfirmModal from '@/components/overlays/ConfirmModal';
import HeroSlideFormModal from './HeroSlideFormModal';
import type { HeroSlide } from '@/types/school';

interface HeroSlidesPageProps {
    slides: HeroSlide[];
}

export default function HeroSlidesPage({ slides }: HeroSlidesPageProps) {
    const [editing, setEditing] = useState<HeroSlide | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [deleting, setDeleting] = useState<HeroSlide | null>(null);

    const openCreate = () => {
        setEditing(null);
        setFormOpen(true);
    };

    const openEdit = (slide: HeroSlide) => {
        setEditing(slide);
        setFormOpen(true);
    };

    const handleDelete = () => {
        if (!deleting) return;
        router.delete(`/admin/hero-slides/${deleting.id}`, {
            onSuccess: () => setDeleting(null),
        });
    };

    const columns = useMemo<Array<LegacyColumnDef<HeroSlide, unknown>>>(
        () => [
            {
                accessorKey: 'sort_order',
                header: 'Urutan',
                cell: ({ row }) => (
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {row.original.sort_order}
                    </span>
                ),
            },
            {
                accessorKey: 'title',
                header: 'Judul & Subjudul',
                cell: ({ row }) => (
                    <div className="max-w-md">
                        <p className="font-bold text-slate-800 dark:text-white">
                            {row.original.title}{' '}
                            {row.original.highlight_text && (
                                <span className="text-brand-600 dark:text-brand-400">
                                    {row.original.highlight_text}
                                </span>
                            )}
                        </p>
                        {row.original.subtitle && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                                {row.original.subtitle}
                            </p>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: 'is_active',
                header: 'Status',
                cell: ({ row }) => (
                    <StatusPill
                        label={row.original.is_active ? 'Aktif' : 'Nonaktif'}
                        tone={row.original.is_active ? 'emerald' : 'neutral'}
                    />
                ),
            },
            {
                id: 'actions',
                header: 'Aksi',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => openEdit(row.original)}
                            className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-surface-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-50 hover:text-brand-600"
                        >
                            Edit
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleting(row.original)}
                            className="px-2.5 py-1 rounded-md bg-rose-50 dark:bg-rose-950/40 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100"
                        >
                            Hapus
                        </button>
                    </div>
                ),
            },
        ],
        []
    );

    return (
        <AdminLayout>
            <Head title="Manajemen Hero Slider" />

            <DashboardPageHeader
                title="Hero Slider Beranda"
                description="Atur judul, sorotan, dan CTA utama pada halaman depan unit."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Hero Slider' }]}
                actions={
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm"
                    >
                        + Tambah Slide
                    </button>
                }
            />

            <DataTable
                data={slides}
                columns={columns}
                searchPlaceholder="Cari judul slide..."
                emptyTitle="Belum ada hero slide"
            />

            <HeroSlideFormModal open={formOpen} slide={editing} onClose={() => setFormOpen(false)} />

            <ConfirmModal
                open={Boolean(deleting)}
                title="Hapus Hero Slide"
                message={`Hapus slide "${deleting?.title ?? ''}" dari beranda unit?`}
                confirmLabel="Hapus Slide"
                onConfirm={handleDelete}
                onCancel={() => setDeleting(null)}
            />
        </AdminLayout>
    );
}
