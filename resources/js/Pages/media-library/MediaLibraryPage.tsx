import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import FilterPillGroup from '@/components/pills/FilterPillGroup';
import FormInput from '@/components/forms/FormInput';
import FormSelect from '@/components/forms/FormSelect';
import ConfirmModal from '@/components/overlays/ConfirmModal';
import { postJson } from '@/lib/csrf';
import { useAppDispatch } from '@/store/hooks';
import { pushToast } from '@/store/uiSlice';
import type { MediaAsset } from '@/types/school';

interface MediaLibraryPageProps {
    assets: MediaAsset[];
    activeCollection: string;
}

export default function MediaLibraryPage({ assets, activeCollection }: MediaLibraryPageProps) {
    const dispatch = useAppDispatch();
    const [deleting, setDeleting] = useState<MediaAsset | null>(null);
    const [aiLoadingId, setAiLoadingId] = useState<number | null>(null);

    const { data, setData, post, processing, reset, errors } = useForm<{
        file: File | null;
        collection: MediaAsset['collection'];
        alt_text: string;
    }>({
        file: null,
        collection: 'post',
        alt_text: '',
    });

    const handleUpload = (event: React.FormEvent) => {
        event.preventDefault();
        if (!data.file) return;
        post('/admin/media', {
            forceFormData: true,
            onSuccess: () => reset(),
        });
    };

    const handleAiAltText = async (asset: MediaAsset) => {
        setAiLoadingId(asset.id);
        try {
            await postJson<{ alt_text: string }>(`/admin/ai/media/${asset.id}/alt-text`, {
                context_hint: asset.file_name,
            });
            dispatch(pushToast({ variant: 'success', message: 'Alt-text AI berhasil diperbarui.' }));
            router.reload({ only: ['assets'] });
        } catch (err) {
            dispatch(
                pushToast({
                    variant: 'error',
                    message: err instanceof Error ? err.message : 'Gagal membuat alt-text AI.',
                })
            );
        } finally {
            setAiLoadingId(null);
        }
    };

    return (
        <AdminLayout>
            <Head title="Media Library Unit" />

            <DashboardPageHeader
                title="Media Library Internal"
                description="Unggah foto (konversi WebP otomatis) dan dokumen PDF untuk artikel, galeri, serta brosur."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Media Library' }]}
            />

            <form
                onSubmit={handleUpload}
                className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 shadow-soft grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
            >
                <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        File (JPG, PNG, WebP, PDF)
                    </label>
                    <input
                        type="file"
                        required
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        onChange={(e) => setData('file', e.target.files?.[0] ?? null)}
                        className="block w-full text-xs text-slate-600 dark:text-slate-300"
                    />
                    {errors.file && <p className="text-xs text-rose-600">{errors.file}</p>}
                </div>

                <FormSelect
                    label="Koleksi"
                    value={data.collection}
                    onChange={(e) => setData('collection', e.target.value as MediaAsset['collection'])}
                    options={[
                        { value: 'post', label: 'Artikel / Kabar' },
                        { value: 'gallery', label: 'Galeri Kegiatan' },
                        { value: 'brochure', label: 'Brosur PPDB' },
                        { value: 'bulletin', label: 'Buletin PDF' },
                        { value: 'facility', label: 'Fasilitas' },
                        { value: 'profile', label: 'Profil / Kepsek' },
                    ]}
                />

                <FormInput
                    label="Alt Text (Opsional)"
                    placeholder="Keterangan singkat gambar"
                    value={data.alt_text}
                    onChange={(e) => setData('alt_text', e.target.value)}
                />

                <button
                    type="submit"
                    disabled={processing}
                    className="py-2.5 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-60"
                >
                    {processing ? 'Mengunggah...' : 'Unggah File'}
                </button>
            </form>

            <FilterPillGroup
                value={activeCollection}
                onChange={(col) => router.get('/admin/media', { collection: col }, { preserveState: true })}
                options={[
                    { value: 'all', label: 'Semua' },
                    { value: 'post', label: 'Artikel' },
                    { value: 'gallery', label: 'Galeri' },
                    { value: 'brochure', label: 'Brosur' },
                    { value: 'bulletin', label: 'Buletin' },
                    { value: 'profile', label: 'Profil' },
                ]}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {assets.map((asset) => {
                    const isImage = asset.mime_type.startsWith('image/');
                    return (
                        <div
                            key={asset.id}
                            className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 overflow-hidden shadow-soft flex flex-col"
                        >
                            {isImage ? (
                                <img
                                    src={asset.url}
                                    alt={asset.alt_text ?? asset.file_name}
                                    className="h-40 w-full object-cover"
                                />
                            ) : (
                                <div className="h-40 bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center text-rose-600">
                                    <i className="ph-duotone ph-file-pdf text-5xl" />
                                </div>
                            )}
                            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                                        {asset.collection}
                                    </span>
                                    <p className="text-xs font-bold text-slate-800 dark:text-white truncate mt-0.5">
                                        {asset.file_name}
                                    </p>
                                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                                        {asset.alt_text ?? 'Belum ada alt-text'}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {isImage && (
                                        <button
                                            type="button"
                                            disabled={aiLoadingId === asset.id}
                                            onClick={() => handleAiAltText(asset)}
                                            className="flex-1 px-2.5 py-1.5 rounded-md bg-amber-400 hover:bg-amber-500 text-slate-950 text-[11px] font-bold"
                                        >
                                            {aiLoadingId === asset.id ? 'Memproses...' : 'AI Alt-Text'}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setDeleting(asset)}
                                        className="px-2.5 py-1.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-[11px] font-semibold"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <ConfirmModal
                open={Boolean(deleting)}
                title="Hapus Aset Media"
                message={`Hapus file "${deleting?.file_name ?? ''}" dari penyimpanan?`}
                confirmLabel="Hapus File"
                onConfirm={() => {
                    if (!deleting) return;
                    router.delete(`/admin/media/${deleting.id}`, {
                        onSuccess: () => setDeleting(null),
                    });
                }}
                onCancel={() => setDeleting(null)}
            />
        </AdminLayout>
    );
}
