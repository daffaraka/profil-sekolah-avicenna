import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import type { GalleryAlbumItem, SharedInertiaProps } from '@/types/school';

interface GalleryPublicProps {
    albums: GalleryAlbumItem[];
}

export default function GalleryPublicPage({ albums }: GalleryPublicProps) {
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;

    return (
        <PublicLayout>
            <Head title={`Galeri Kegiatan - ${activeUnit?.name ?? 'Avicenna'}`} />

            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-6 max-w-6xl space-y-12">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold mb-4">
                            Dokumentasi Kegiatan
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">
                            Galeri {activeUnit?.name}
                        </h1>
                    </div>

                    {albums.length === 0 ? (
                        <div className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-12 text-center text-slate-500">
                            Belum ada album kegiatan yang dipublikasikan.
                        </div>
                    ) : (
                        <div className="space-y-12">
                            {albums.map((album) => (
                                <div
                                    key={album.id}
                                    className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-soft space-y-6"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                                {album.title}
                                            </h2>
                                            {album.description && (
                                                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                                                    {album.description}
                                                </p>
                                            )}
                                        </div>
                                        {album.event_date && (
                                            <span className="text-xs font-semibold text-slate-400">
                                                {new Date(album.event_date).toLocaleDateString('id-ID')}
                                            </span>
                                        )}
                                    </div>

                                    {album.items && album.items.length > 0 && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {album.items.map((item) =>
                                                item.media?.url ? (
                                                    <figure key={item.id} className="overflow-hidden rounded-2xl">
                                                        <img
                                                            src={item.media.url}
                                                            alt={item.caption ?? album.title}
                                                            className="h-56 w-full object-cover"
                                                        />
                                                        {item.caption && (
                                                            <figcaption className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                                                                {item.caption}
                                                            </figcaption>
                                                        )}
                                                    </figure>
                                                ) : null
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
