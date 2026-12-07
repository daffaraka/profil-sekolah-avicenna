import { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import DataTable from '@/components/datatable/DataTable';
import StatusPill from '@/components/pills/StatusPill';
import ConfirmModal from '@/components/overlays/ConfirmModal';
import type { PostItem } from '@/types/school';

interface PostListPageProps {
    posts: PostItem[];
}

export default function PostListPage({ posts }: PostListPageProps) {
    const [deleting, setDeleting] = useState<PostItem | null>(null);

    const columns = useMemo<Array<LegacyColumnDef<PostItem, unknown>>>(
        () => [
            {
                accessorKey: 'title',
                header: 'Judul & Cakupan',
                cell: ({ row }) => (
                    <div className="max-w-md">
                        <p className="font-bold text-slate-800 dark:text-white line-clamp-1">
                            {row.original.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                            <span>{row.original.category?.name ?? 'Artikel'}</span>
                            <span>·</span>
                            <span>{row.original.school_unit_id === null ? 'Yayasan (Semua Unit)' : 'Unit Ini'}</span>
                            {row.original.education_level && (
                                <>
                                    <span>·</span>
                                    <span>{row.original.education_level.code.toUpperCase()}</span>
                                </>
                            )}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'status',
                header: 'Status',
                cell: ({ row }) => {
                    const st = row.original.status;
                    const tone = st === 'published' ? 'emerald' : st === 'scheduled' ? 'blue' : 'amber';
                    return <StatusPill label={st} tone={tone} />;
                },
            },
            {
                accessorKey: 'views_count',
                header: 'Metrik',
                cell: ({ row }) => (
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                        <span>{row.original.views_count} baca</span>
                        <span className="mx-1.5">·</span>
                        <span>{row.original.helpful_count} suka</span>
                    </div>
                ),
            },
            {
                id: 'actions',
                header: 'Aksi',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <Link
                            href={`/admin/posts/${row.original.id}/edit`}
                            className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-surface-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-brand-50 hover:text-brand-600"
                        >
                            Edit
                        </Link>
                        {row.original.preview_token && (
                            <a
                                href={`/kabar/${row.original.slug}?preview=${row.original.preview_token}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/40 text-xs font-semibold text-blue-700 dark:text-blue-300"
                            >
                                Pratinjau
                            </a>
                        )}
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
            <Head title="Kabar Avicenna - Berita, Prestasi, Buletin" />

            <DashboardPageHeader
                title="Kabar Avicenna"
                description="Kelola Berita Sekolah, Prestasi Siswa & Guru, serta Buletin PDF unit maupun lintas yayasan."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Kabar Avicenna' }]}
                actions={
                    <Link
                        href="/admin/posts/create"
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm"
                    >
                        + Tulis Kabar Baru
                    </Link>
                }
            />

            <DataTable
                data={posts}
                columns={columns}
                searchPlaceholder="Cari judul artikel..."
                emptyTitle="Belum ada artikel Kabar Avicenna"
            />

            <ConfirmModal
                open={Boolean(deleting)}
                title="Hapus Artikel"
                message={`Hapus "${deleting?.title ?? ''}" secara permanen?`}
                confirmLabel="Hapus Artikel"
                onConfirm={() => {
                    if (!deleting) return;
                    router.delete(`/admin/posts/${deleting.id}`, {
                        onSuccess: () => setDeleting(null),
                    });
                }}
                onCancel={() => setDeleting(null)}
            />
        </AdminLayout>
    );
}
