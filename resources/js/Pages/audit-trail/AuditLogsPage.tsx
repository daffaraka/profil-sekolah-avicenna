import { useMemo } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import DataTable from '@/components/datatable/DataTable';
import StatusPill from '@/components/pills/StatusPill';
import FilterPillGroup from '@/components/pills/FilterPillGroup';
import type { AuditLogItem, SharedInertiaProps } from '@/types/school';

interface AuditLogsPageProps {
    logs: AuditLogItem[];
    filters: {
        module: string;
        action: string;
        scope: string;
    };
}

export default function AuditLogsPage({ logs, filters }: AuditLogsPageProps) {
    const { props } = usePage<SharedInertiaProps>();
    const isSuperAdmin = props.auth.user?.is_super_admin ?? false;

    const applyFilter = (key: 'module' | 'action' | 'scope', value: string) => {
        router.get(
            '/admin/audit-logs',
            { ...filters, [key]: value },
            { preserveState: true, preserveScroll: true }
        );
    };

    const columns = useMemo<Array<LegacyColumnDef<AuditLogItem, unknown>>>(
        () => [
            {
                accessorKey: 'created_at',
                header: 'Waktu',
                cell: ({ row }) => (
                    <span className="text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {new Date(row.original.created_at).toLocaleString('id-ID')}
                    </span>
                ),
            },
            {
                accessorKey: 'actor_name',
                header: 'Pelaku',
                cell: ({ row }) => (
                    <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                            {row.original.actor_name ?? 'Sistem'}
                        </p>
                        <p className="text-xs text-slate-500">{row.original.actor_role ?? 'guest'}</p>
                    </div>
                ),
            },
            {
                accessorKey: 'module',
                header: 'Modul',
                cell: ({ row }) => (
                    <StatusPill label={row.original.module} tone="indigo" withDot={false} />
                ),
            },
            {
                accessorKey: 'action',
                header: 'Aksi',
                cell: ({ row }) => {
                    const act = row.original.action;
                    const tone =
                        act === 'login_failed' || act === 'deleted'
                            ? 'rose'
                            : act === 'created'
                              ? 'emerald'
                              : 'blue';
                    return <StatusPill label={act} tone={tone} />;
                },
            },
            {
                accessorKey: 'description',
                header: 'Ringkasan Aktivitas',
                cell: ({ row }) => (
                    <div className="max-w-md">
                        <p className="text-sm text-slate-700 dark:text-slate-200">
                            {row.original.description}
                        </p>
                        {row.original.ip_address && (
                            <p className="text-[11px] text-slate-400 mt-0.5">
                                IP: {row.original.ip_address}
                            </p>
                        )}
                    </div>
                ),
            },
        ],
        []
    );

    return (
        <AdminLayout>
            <Head title="Audit Trail Aktivitas" />

            <DashboardPageHeader
                title="Audit Trail Keamanan & Aktivitas"
                description="Catatan immutable login, perubahan hak akses, dan mutasi data per unit."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Audit Trail' }]}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <FilterPillGroup
                    value={filters.module}
                    onChange={(val) => applyFilter('module', val)}
                    options={[
                        { value: 'all', label: 'Semua Modul' },
                        { value: 'auth', label: 'Auth' },
                        { value: 'settings', label: 'Settings' },
                        { value: 'messages', label: 'Messages' },
                        { value: 'users', label: 'Users' },
                    ]}
                />

                {isSuperAdmin && (
                    <FilterPillGroup
                        value={filters.scope}
                        onChange={(val) => applyFilter('scope', val)}
                        options={[
                            { value: 'unit', label: 'Unit Aktif' },
                            { value: 'all', label: 'Semua Unit (Yayasan)' },
                        ]}
                    />
                )}
            </div>

            <DataTable
                data={logs}
                columns={columns}
                searchPlaceholder="Cari pelaku, modul, atau deskripsi..."
                emptyTitle="Belum ada catatan audit"
            />
        </AdminLayout>
    );
}
