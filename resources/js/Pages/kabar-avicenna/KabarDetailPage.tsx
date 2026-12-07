import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PostItem } from '@/types/school';

interface KabarDetailProps {
    post: PostItem;
    relatedPosts: PostItem[];
    isPreview: boolean;
}

export default function KabarDetailPage({ post, relatedPosts, isPreview }: KabarDetailProps) {
    const handleHelpful = () => {
        router.post(`/kabar/${post.id}/helpful`, {}, { preserveScroll: true });
    };

    return (
        <PublicLayout>
            <Head title={post.meta_title || post.title} />

            <article className="py-14 lg:py-20">
                <div className="container mx-auto px-6 max-w-4xl space-y-8">
                    {isPreview && (
                        <div className="rounded-xl bg-amber-100 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700 px-4 py-3 text-sm font-semibold text-amber-900 dark:text-amber-200">
                            Mode Pratinjau Draft — Artikel ini belum dipublikasikan untuk umum.
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            <Link href="/kabar" className="hover:underline">
                                Kabar Avicenna
                            </Link>
                            <span>/</span>
                            <span>{post.category?.name ?? 'Artikel'}</span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">
                            {post.title}
                        </h1>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                            <span>Oleh {post.author?.name ?? 'Tim Humas Avicenna'}</span>
                            {post.published_at && (
                                <span>{new Date(post.published_at).toLocaleDateString('id-ID')}</span>
                            )}
                            <span>{post.reading_time} menit baca</span>
                            <span>{post.views_count} pembaca</span>
                        </div>
                    </div>

                    {post.featured_media?.url && (
                        <img
                            src={post.featured_media.url}
                            alt={post.featured_image_alt ?? post.title}
                            className="w-full max-h-[480px] object-cover rounded-3xl shadow-xl"
                        />
                    )}

                    <div
                        className="prose prose-lg dark:prose-invert max-w-none text-slate-700 dark:text-slate-200 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: post.content_html }}
                    />

                    {(post.attachment_media?.url || post.external_url) && (
                        <div className="rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-bold text-slate-900 dark:text-white">
                                    Lampiran Dokumen / Buletin
                                </p>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                                    {post.attachment_media?.file_name ?? 'Buka tautan dokumen terkait'}
                                </p>
                            </div>
                            <a
                                href={post.attachment_media?.url ?? post.external_url ?? '#'}
                                target="_blank"
                                rel="noreferrer"
                                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shrink-0 text-center"
                            >
                                Buka Dokumen
                            </a>
                        </div>
                    )}

                    <div className="pt-6 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
                        <button
                            type="button"
                            onClick={handleHelpful}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold hover:opacity-90"
                        >
                            <i className="ph-duotone ph-thumbs-up text-lg" />
                            <span>Artikel Bermanfaat ({post.helpful_count})</span>
                        </button>

                        <Link
                            href="/kabar"
                            className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                            &larr; Kembali ke Kabar Avicenna
                        </Link>
                    </div>

                    {relatedPosts.length > 0 && (
                        <div className="pt-10 border-t border-slate-200 dark:border-slate-800 space-y-4">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                Kabar Terkait
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {relatedPosts.map((rel) => (
                                    <Link
                                        key={rel.id}
                                        href={`/kabar/${rel.slug}`}
                                        className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 hover:border-blue-500 transition-colors"
                                    >
                                        <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">
                                            {rel.category?.name ?? 'Kabar'}
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1 line-clamp-2">
                                            {rel.title}
                                        </h3>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </article>
        </PublicLayout>
    );
}
