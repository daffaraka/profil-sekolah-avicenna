import { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import type { LegacyColumnDef } from '@tanstack/react-table/legacy';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import DataTable from '@/components/datatable/DataTable';
import ModalDialog from '@/components/overlays/ModalDialog';
import FormInput from '@/components/forms/FormInput';
import FormSelect from '@/components/forms/FormSelect';
import FormSwitch from '@/components/forms/FormSwitch';
import MediaLibraryModal from '@/components/editor/MediaLibraryModal';
import StatusPill from '@/components/pills/StatusPill';
import type { EducationLevelSummary, PpdbBrochureItem } from '@/types/school';

interface PpdbBrochureManagerProps {
    brochures: PpdbBrochureItem[];
    levels: EducationLevelSummary[];
}

export default function PpdbBrochureManagerPage({ brochures, levels }: PpdbBrochureManagerProps) {
    const [editing, setEditing] = useState<PpdbBrochureItem | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [pdfPickerOpen, setPdfPickerOpen] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        education_level_id: levels[0]?.id ?? 1,
        academic_year: '2026-2027',
        title: '',
        brochure_media_id: null as number | null,
        external_url: '',
        registration_url: 'https://ppdb.sekolah-avicenna.sch.id/',
        is_active: true,
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (item: PpdbBrochureItem) => {
        setEditing(item);
        setData({
            education_level_id: item.education_level_id,
            academic_year: item.academic_year,
            title: item.title,
            brochure_media_id: item.brochure_media_id,
            external_url: item.external_url ?? '',
            registration_url: item.registration_url ?? '',
            is_active: item.is_active,
        });
        setModalOpen(true);
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (editing) {
            put(`/admin/ppdb/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/admin/ppdb', { onSuccess: () => setModalOpen(false) });
        }
    };

    const columns = useMemo<Array<LegacyColumnDef<PpdbBrochureItem, unknown>>>(
        () => [
            {
                accessorKey: 'title',
                header: 'Brosur & Tahun Ajaran',
                cell: ({ row }) => (
                    <div>
                        <p className="font-bold text-slate-800 dark:text-white">{row.original.title}</p>
                        <p className="text-xs text-slate-500">
                            {row.original.education_level?.name} · T.P {row.original.academic_year}
                        </p>
                    </div>
                ),
            },
            {
                id: 'source',
                header: 'Sumber File',
                cell: ({ row }) => (
                    <StatusPill
                        label={row.original.brochure_media_id ? 'PDF Internal' : 'Google Drive / Eksternal'}
                        tone={row.original.brochure_media_id ? 'blue' : 'indigo'}
                        withDot={false}
                    />
                ),
            },
            {
                accessorKey: 'downloads_count',
                header: 'Unduhan',
                cell: ({ row }) => (
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {row.original.downloads_count}x
                    </span>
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
                            className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-surface-700 text-xs font-semibold"
                        >
                            Edit
                        </button>
                        <button
                            type="button"
                            onClick={() => router.delete(`/admin/ppdb/${row.original.id}`)}
                            className="px-2.5 py-1 rounded-md bg-rose-50 dark:bg-rose-950/40 text-xs font-semibold text-rose-600"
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
            <Head title="PPDB & Brosur Unit" />

            <DashboardPageHeader
                title="PPDB & Unduhan Brosur"
                description="Kelola brosur pendaftaran per jenjang menggunakan file PDF internal maupun tautan Google Drive."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'PPDB & Brosur' }]}
                actions={
                    <button
                        type="button"
                        onClick={openCreate}
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
                    >
                        + Tambah Brosur
                    </button>
                }
            />

            <DataTable
                data={brochures}
                columns={columns}
                searchPlaceholder="Cari judul brosur atau jenjang..."
                emptyTitle="Belum ada brosur PPDB"
            />

            <ModalDialog
                open={modalOpen}
                title={editing ? 'Edit Brosur PPDB' : 'Tambah Brosur PPDB'}
                maxWidth="2xl"
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormSelect
                            label="Jenjang"
                            value={data.education_level_id}
                            onChange={(e) => setData('education_level_id', Number(e.target.value))}
                            options={levels.map((l) => ({ value: l.id, label: l.name }))}
                        />
                        <FormInput
                            label="Tahun Ajaran"
                            required
                            value={data.academic_year}
                            onChange={(e) => setData('academic_year', e.target.value)}
                        />
                    </div>

                    <FormInput
                        label="Judul Brosur"
                        required
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        error={errors.title}
                    />

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setPdfPickerOpen(true)}
                            className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-surface-700 text-xs font-semibold"
                        >
                            {data.brochure_media_id
                                ? `PDF Media Library Terpilih (#${data.brochure_media_id})`
                                : 'Pilih File PDF Internal (Opsional)'}
                        </button>
                        {data.brochure_media_id && (
                            <button
                                type="button"
                                onClick={() => setData('brochure_media_id', null)}
                                className="text-xs text-rose-600 hover:underline"
                            >
                                Lepas PDF Internal
                            </button>
                        )}
                    </div>

                    <FormInput
                        label="Tautan Google Drive / Eksternal (Opsional jika ada PDF)"
                        type="url"
                        placeholder="https://drive.google.com/file/d/..."
                        value={data.external_url}
                        onChange={(e) => setData('external_url', e.target.value)}
                        error={errors.external_url}
                    />

                    <FormInput
                        label="URL Portal Pendaftaran Online"
                        type="url"
                        value={data.registration_url}
                        onChange={(e) => setData('registration_url', e.target.value)}
                    />

                    <FormSwitch
                        label="Brosur Aktif"
                        checked={data.is_active}
                        onChange={(val) => setData('is_active', val)}
                    />

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="px-4 py-2 rounded-lg border text-sm"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold"
                        >
                            Simpan Brosur
                        </button>
                    </div>
                </form>
            </ModalDialog>

            <MediaLibraryModal
                open={pdfPickerOpen}
                collection="brochure"
                accept="application/pdf"
                onSelect={(asset) => setData('brochure_media_id', asset.id)}
                onClose={() => setPdfPickerOpen(false)}
            />
        </AdminLayout>
    );
}
