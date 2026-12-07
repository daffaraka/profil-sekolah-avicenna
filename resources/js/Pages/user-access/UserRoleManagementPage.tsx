import { useMemo, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import DataTable from '@/components/datatable/DataTable';
import StatusPill from '@/components/pills/StatusPill';
import UserFormModal, { type ManagedUserRow } from './UserFormModal';
import type { SharedInertiaProps } from '@/types/school';

interface UserRoleManagementProps {
    users: ManagedUserRow[];
    availableRoles: string[];
    units: Array<{ id: number; code: string; name: string }>;
    levels: Array<{ id: number; school_unit_id: number; code: string; name: string }>;
}

export default function UserRoleManagementPage({
    users,
    availableRoles,
    units,
    levels,
}: UserRoleManagementProps) {
    const { props } = usePage<SharedInertiaProps>();
    const isSuperAdmin = props.auth.user?.is_super_admin ?? false;
    const [editing, setEditing] = useState<ManagedUserRow | null>(null);
    const [formOpen, setFormOpen] = useState(false);

    const columns = useMemo<Array<LegacyColumnDef<ManagedUserRow, unknown>>>(
        () => [
            {
                accessorKey: 'name',
                header: 'Nama & Email',
                cell: ({ row }) => (
                    <div>
                        <p className="font-bold text-slate-800 dark:text-white">{row.original.name}</p>
                        <p className="text-xs text-slate-500">{row.original.email}</p>
                    </div>
                ),
            },
            {
                accessorKey: 'default_unit_name',
                header: 'Unit & Jenjang',
                cell: ({ row }) => (
                    <div className="text-xs">
                        <p className="font-semibold text-slate-700 dark:text-slate-200">
                            {row.original.default_unit_name}
                        </p>
                        {row.original.education_level_name && (
                            <p className="text-slate-500">{row.original.education_level_name}</p>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: 'roles',
                header: 'Role',
                cell: ({ row }) => (
                    <StatusPill label={row.original.roles[0] ?? 'staff'} tone="indigo" withDot={false} />
                ),
            },
            {
                accessorKey: 'is_active',
                header: 'Status',
                cell: ({ row }) => (
                    <StatusPill
                        label={row.original.is_active ? 'Aktif' : 'Nonaktif'}
                        tone={row.original.is_active ? 'emerald' : 'rose'}
                    />
                ),
            },
            {
                id: 'actions',
                header: 'Aksi',
                cell: ({ row }) => (
                    <button
                        type="button"
                        onClick={() => {
                            setEditing(row.original);
                            setFormOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-surface-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-50 hover:text-brand-600"
                    >
                        Kelola Akses
                    </button>
                ),
            },
        ],
        []
    );

    return (
        <AdminLayout>
            <Head title="Manajemen Staf & Hak Akses" />

            <DashboardPageHeader
                title="Staf & Hak Akses Unit"
                description="Kelola akun administrator, humas, admin jenjang, dan panitia PPDB per unit."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Staf & Hak Akses' }]}
                actions={
                    <button
                        type="button"
                        onClick={() => {
                            setEditing(null);
                            setFormOpen(true);
                        }}
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm"
                    >
                        + Tambah Staf
                    </button>
                }
            />

            <DataTable
                data={users}
                columns={columns}
                searchPlaceholder="Cari nama, email, atau role..."
                emptyTitle="Belum ada staf terdaftar"
            />

            <UserFormModal
                open={formOpen}
                editingUser={editing}
                availableRoles={availableRoles}
                units={units}
                levels={levels}
                isSuperAdmin={isSuperAdmin}
                onClose={() => setFormOpen(false)}
            />
        </AdminLayout>
    );
}
