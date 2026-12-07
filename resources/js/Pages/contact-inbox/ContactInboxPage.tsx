import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import DataTable from '@/components/datatable/DataTable';
import FilterPillGroup from '@/components/pills/FilterPillGroup';
import StatusPill from '@/components/pills/StatusPill';
import ConfirmModal from '@/components/overlays/ConfirmModal';
import ContactDetailModal from './ContactDetailModal';
import type { ContactMessageItem } from '@/types/school';

interface ContactInboxProps {
    messages: ContactMessageItem[];
    counts: Record<string, number>;
    filters: {
        status: string;
        inquiry_type: string;
        search: string;
    };
}

export default function ContactInboxPage({ messages, counts, filters }: ContactInboxProps) {
    const [selected, setSelected] = useState<ContactMessageItem | null>(null);
    const [deleting, setDeleting] = useState<ContactMessageItem | null>(null);

    const applyStatusFilter = (status: string) => {
        router.get('/admin/messages', { ...filters, status }, { preserveState: true });
    };

    const columns = useMemo<Array<LegacyColumnDef<ContactMessageItem, unknown>>>(
        () => [
            {
                accessorKey: 'name',
                header: 'Pengirim',
                cell: ({ row }) => (
                    <div>
                        <p className="font-bold text-slate-800 dark:text-white">{row.original.name}</p>
                        <p className="text-xs text-slate-500">{row.original.email}</p>
                    </div>
                ),
            },
            {
                accessorKey: 'subject',
                header: 'Subjek & Tujuan',
                cell: ({ row }) => (
                    <div className="max-w-md">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{row.original.subject}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {row.original.inquiry_type.toUpperCase()}
                            {row.original.education_level ? ` · ${row.original.education_level.name}` : ''}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                cell: ({ row }) => {
                    const st = row.original.status;
                    const tone = st === 'unread' ? 'amber' : st === 'replied' ? 'emerald' : st === 'archived' ? 'neutral' : 'blue';
                    return <StatusPill label={st} tone={tone} />;
                },
            },
            {
                id: 'actions',
                header: 'Aksi',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setSelected(row.original)}
                            className="px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-950/50 text-xs font-semibold text-brand-700 dark:text-brand-300"
                        >
                            Detail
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
            <Head title="Kotak Masuk Unit" />

            <DashboardPageHeader
                title="Kotak Masuk Kontak & PPDB"
                description="Kelola pertanyaan calon wali murid dan pengunjung website unit."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Kotak Masuk' }]}
            />

            <FilterPillGroup
                value={filters.status}
                onChange={applyStatusFilter}
                options={[
                    { value: 'all', label: 'Semua', count: counts.all ?? 0 },
                    { value: 'unread', label: 'Belum Dibaca', count: counts.unread ?? 0 },
                    { value: 'read', label: 'Dibaca', count: counts.read ?? 0 },
                    { value: 'replied', label: 'Dibalas', count: counts.replied ?? 0 },
                    { value: 'archived', label: 'Arsip', count: counts.archived ?? 0 },
                ]}
            />

            <DataTable
                data={messages}
                columns={columns}
                searchPlaceholder="Cari pengirim, email, atau subjek..."
                emptyTitle="Kotak masuk kosong"
            />

            <ContactDetailModal
                open={Boolean(selected)}
                message={selected}
                onClose={() => setSelected(null)}
            />

            <ConfirmModal
                open={Boolean(deleting)}
                title="Hapus Pesan Kontak"
                message={`Hapus pesan "${deleting?.subject ?? ''}" dari ${deleting?.name ?? ''}?`}
                confirmLabel="Hapus Pesan"
                onConfirm={() => {
                    if (!deleting) return;
                    router.delete(`/admin/messages/${deleting.id}`, {
                        onSuccess: () => setDeleting(null),
                    });
                }}
                onCancel={() => setDeleting(null)}
            />
        </AdminLayout>
    );
}
