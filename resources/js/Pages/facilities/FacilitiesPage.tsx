import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import DataTable from '@/components/datatable/DataTable';
import StatusPill from '@/components/pills/StatusPill';
import ConfirmModal from '@/components/overlays/ConfirmModal';
import FacilityFormModal from './FacilityFormModal';
import type { FacilityItem } from '@/types/school';

interface FacilitiesPageProps {
    facilities: FacilityItem[];
}

export default function FacilitiesPage({ facilities }: FacilitiesPageProps) {
    const [editing, setEditing] = useState<FacilityItem | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [deleting, setDeleting] = useState<FacilityItem | null>(null);

    const columns = useMemo<Array<LegacyColumnDef<FacilityItem, unknown>>>(
        () => [
            {
                accessorKey: 'name',
                header: 'Nama Fasilitas',
                cell: ({ row }) => (
                    <div>
                        <p className="font-bold text-slate-800 dark:text-white">{row.original.name}</p>
                        {row.original.short_description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 max-w-md">
                                {row.original.short_description}
                            </p>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: 'category',
                header: 'Kategori',
                cell: ({ row }) => <StatusPill label={row.original.category} tone="blue" withDot={false} />,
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
                            onClick={() => {
                                setEditing(row.original);
                                setFormOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-surface-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-50 hover:text-brand-600"
                        >
                            Edit
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleting(row.original)}
                            className="px-2.5 py-1 rounded-md bg-rose-50 dark:bg-rose-950/40 text-xs font-semibold text-rose-600 dark:text-rose-400"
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
            <Head title="Manajemen Fasilitas Unit" />

            <DashboardPageHeader
                title="Fasilitas Sekolah"
                description="Kelola daftar fasilitas pembelajaran, laboratorium, dan sarana unit."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Fasilitas' }]}
                actions={
                    <button
                        type="button"
                        onClick={() => {
                            setEditing(null);
                            setFormOpen(true);
                        }}
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm"
                    >
                        + Tambah Fasilitas
                    </button>
                }
            />

            <DataTable
                data={facilities}
                columns={columns}
                searchPlaceholder="Cari nama atau kategori fasilitas..."
                emptyTitle="Belum ada fasilitas"
            />

            <FacilityFormModal open={formOpen} facility={editing} onClose={() => setFormOpen(false)} />

            <ConfirmModal
                open={Boolean(deleting)}
                title="Hapus Fasilitas"
                message={`Hapus fasilitas "${deleting?.name ?? ''}"?`}
                confirmLabel="Hapus"
                onConfirm={() => {
                    if (!deleting) return;
                    router.delete(`/admin/facilities/${deleting.id}`, {
                        onSuccess: () => setDeleting(null),
                    });
                }}
                onCancel={() => setDeleting(null)}
            />
        </AdminLayout>
    );
}
