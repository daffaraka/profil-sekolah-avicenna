import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import ModalDialog from '@/components/overlays/ModalDialog';
import FormInput from '@/components/forms/FormInput';
import FormSelect from '@/components/forms/FormSelect';
import FormTextarea from '@/components/forms/FormTextarea';
import FormSwitch from '@/components/forms/FormSwitch';
import MediaLibraryModal from '@/components/editor/MediaLibraryModal';
import StatusPill from '@/components/pills/StatusPill';
import type { EducationLevelSummary, GalleryAlbumItem } from '@/types/school';

interface GalleryManagerProps {
    albums: GalleryAlbumItem[];
    levels: EducationLevelSummary[];
}

export default function GalleryManagerPage({ albums, levels }: GalleryManagerProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [photoAlbumId, setPhotoAlbumId] = useState<number | null>(null);

    const { data, setData, post, processing, reset } = useForm({
        title: '',
        education_level_id: '',
        description: '',
        event_date: '',
        is_published: true,
    });

    const handleCreateAlbum = (event: React.FormEvent) => {
        event.preventDefault();
        post('/admin/gallery', {
            onSuccess: () => {
                reset();
                setModalOpen(false);
            },
        });
    };

    return (
        <AdminLayout>
            <Head title="Galeri Kegiatan Unit" />

            <DashboardPageHeader
                title="Galeri Kegiatan Sekolah"
                description="Dokumentasi foto internal per kegiatan dan jenjang."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Galeri' }]}
                actions={
                    <button
                        type="button"
                        onClick={() => setModalOpen(true)}
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
                    >
                        + Buat Album Baru
                    </button>
                }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {albums.map((album) => (
                    <div
                        key={album.id}
                        className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 shadow-soft flex flex-col justify-between gap-4"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <StatusPill
                                    label={album.is_published ? 'Terbit' : 'Draft'}
                                    tone={album.is_published ? 'emerald' : 'neutral'}
                                />
                                <span className="text-xs text-slate-400">
                                    {album.items?.length ?? 0} foto
                                </span>
                            </div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                {album.title}
                            </h2>
                            {album.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                    {album.description}
                                </p>
                            )}
                        </div>

                        {album.items && album.items.length > 0 && (
                            <div className="grid grid-cols-3 gap-2">
                                {album.items.slice(0, 3).map((item) => (
                                    <div key={item.id} className="relative group">
                                        {item.media?.url && (
                                            <img
                                                src={item.media.url}
                                                alt={item.caption ?? album.title}
                                                className="h-16 w-full object-cover rounded-md"
                                            />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.delete(`/admin/gallery/${album.id}/items/${item.id}`)
                                            }
                                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                                            title="Hapus foto"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-surface-700">
                            <button
                                type="button"
                                onClick={() => setPhotoAlbumId(album.id)}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                            >
                                + Tambah Foto
                            </button>
                            <button
                                type="button"
                                onClick={() => router.delete(`/admin/gallery/${album.id}`)}
                                className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-semibold"
                            >
                                Hapus
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <ModalDialog open={modalOpen} title="Buat Album Galeri" onClose={() => setModalOpen(false)}>
                <form onSubmit={handleCreateAlbum} className="space-y-4">
                    <FormInput
                        label="Judul Album"
                        required
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormSelect
                            label="Jenjang (Opsional)"
                            value={data.education_level_id}
                            onChange={(e) => setData('education_level_id', e.target.value)}
                            placeholder="Semua jenjang"
                            options={levels.map((l) => ({ value: l.id, label: l.name }))}
                        />
                        <FormInput
                            label="Tanggal Kegiatan"
                            type="date"
                            value={data.event_date}
                            onChange={(e) => setData('event_date', e.target.value)}
                        />
                    </div>
                    <FormTextarea
                        label="Deskripsi Singkat"
                        rows={3}
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                    />
                    <FormSwitch
                        label="Publikasikan Album"
                        checked={data.is_published}
                        onChange={(val) => setData('is_published', val)}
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
                            Simpan Album
                        </button>
                    </div>
                </form>
            </ModalDialog>

            <MediaLibraryModal
                open={photoAlbumId !== null}
                collection="gallery"
                accept="image/jpeg,image/png,image/webp"
                onSelect={(asset) => {
                    if (!photoAlbumId) return;
                    router.post(`/admin/gallery/${photoAlbumId}/items`, {
                        media_asset_id: asset.id,
                        caption: asset.alt_text,
                    });
                }}
                onClose={() => setPhotoAlbumId(null)}
            />
        </AdminLayout>
    );
}
