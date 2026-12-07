import { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import FormInput from '@/components/forms/FormInput';
import FormSelect from '@/components/forms/FormSelect';
import FormTextarea from '@/components/forms/FormTextarea';
import FormSwitch from '@/components/forms/FormSwitch';
import RichTextEditor from '@/components/editor/RichTextEditor';
import MediaLibraryModal from '@/components/editor/MediaLibraryModal';
import { cn } from '@/lib/cn';
import { postJson } from '@/lib/csrf';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setActiveEditorTab, type EditorTabKey } from '@/store/postEditorSlice';
import { pushToast } from '@/store/uiSlice';
import type { CategoryItem, EducationLevelSummary, PostItem, SharedInertiaProps } from '@/types/school';

interface PostEditorProps {
    post: PostItem | null;
    categories: CategoryItem[];
    levels: EducationLevelSummary[];
}

export default function PostEditorPage({ post, categories, levels }: PostEditorProps) {
    const dispatch = useAppDispatch();
    const activeTab = useAppSelector((state) => state.postEditor.activeTab);
    const { props } = usePage<SharedInertiaProps>();
    const isSuperAdmin = props.auth.user?.is_super_admin ?? false;

    const [coverPickerOpen, setCoverPickerOpen] = useState(false);
    const [pdfPickerOpen, setPdfPickerOpen] = useState(false);
    const [seoLoading, setSeoLoading] = useState(false);

    const { data, setData, post: submitPost, put, processing, errors } = useForm({
        title: post?.title ?? '',
        category_id: post?.category_id ?? (categories[0]?.id ?? 1),
        education_level_id: post?.education_level_id ? String(post.education_level_id) : '',
        excerpt: post?.excerpt ?? '',
        content_html: post?.content_html ?? '<p></p>',
        featured_media_id: post?.featured_media_id ?? null as number | null,
        featured_image_alt: post?.featured_image_alt ?? '',
        attachment_media_id: post?.attachment_media_id ?? null as number | null,
        external_url: post?.external_url ?? '',
        meta_title: post?.meta_title ?? '',
        meta_description: post?.meta_description ?? '',
        focus_keyword: post?.focus_keyword ?? '',
        status: post?.status ?? ('draft' as PostItem['status']),
        is_featured: post?.is_featured ?? false,
        is_global: post?.is_global ?? false,
        tags_text: (post?.tag_names ?? []).join(', '),
    });

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        const tags = data.tags_text
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);

        const payload = {
            ...data,
            education_level_id: data.education_level_id ? Number(data.education_level_id) : null,
            tags,
        };

        if (post) {
            put(`/admin/posts/${post.id}`, { data: payload } as never);
        } else {
            submitPost('/admin/posts', { data: payload } as never);
        }
    };

    const handleGenerateSeo = async () => {
        if (!data.title.trim() || !data.content_html.trim()) {
            dispatch(pushToast({ variant: 'warning', message: 'Isi judul dan konten terlebih dahulu.' }));
            return;
        }
        setSeoLoading(true);
        try {
            const res = await postJson<{
                excerpt: string;
                meta_title: string;
                meta_description: string;
                focus_keyword: string;
            }>('/admin/ai/generate-seo', {
                title: data.title,
                content_html: data.content_html,
            });
            setData((prev) => ({
                ...prev,
                excerpt: res.excerpt || prev.excerpt,
                meta_title: res.meta_title || prev.meta_title,
                meta_description: res.meta_description || prev.meta_description,
                focus_keyword: res.focus_keyword || prev.focus_keyword,
            }));
            dispatch(pushToast({ variant: 'success', message: 'Ringkasan & SEO AI berhasil diisi.' }));
        } catch (err) {
            dispatch(
                pushToast({
                    variant: 'error',
                    message: err instanceof Error ? err.message : 'Gagal membuat SEO AI.',
                })
            );
        } finally {
            setSeoLoading(false);
        }
    };

    const tabs: Array<{ key: EditorTabKey; label: string }> = [
        { key: 'content', label: 'Konten Artikel' },
        { key: 'media', label: 'Sampul & Buletin PDF' },
        { key: 'seo', label: 'SEO & Publikasi' },
    ];

    return (
        <AdminLayout>
            <Head title={post ? `Edit: ${post.title}` : 'Tulis Kabar Avicenna'} />

            <DashboardPageHeader
                title={post ? 'Edit Kabar Avicenna' : 'Tulis Kabar Baru'}
                breadcrumbs={[
                    { label: 'Dashboard', href: '/admin' },
                    { label: 'Kabar Avicenna', href: '/admin/posts' },
                    { label: post ? 'Edit' : 'Baru' },
                ]}
                actions={
                    <Link
                        href="/admin/posts"
                        className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-surface-700 text-xs font-semibold"
                    >
                        Kembali ke Daftar
                    </Link>
                }
            />

            <div className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => dispatch(setActiveEditorTab(tab.key))}
                        className={cn(
                            'px-4 py-2 rounded-lg text-xs font-semibold border transition-colors',
                            activeTab === tab.key
                                ? 'bg-brand-600 text-white border-brand-600'
                                : 'bg-white dark:bg-surface-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-surface-700'
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <form
                onSubmit={handleSubmit}
                className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 sm:p-6 shadow-soft space-y-5"
            >
                {activeTab === 'content' && (
                    <div className="space-y-4">
                        <FormInput
                            label="Judul Kabar / Prestasi / Buletin"
                            required
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            error={errors.title}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <FormSelect
                                label="Kategori"
                                value={data.category_id}
                                onChange={(e) => setData('category_id', Number(e.target.value))}
                                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                            />
                            <FormSelect
                                label="Kaitan Jenjang (Opsional)"
                                value={data.education_level_id}
                                onChange={(e) => setData('education_level_id', e.target.value)}
                                placeholder="Umum Unit"
                                options={levels.map((l) => ({ value: l.id, label: l.name }))}
                            />
                            <FormInput
                                label="Tag (pisahkan koma)"
                                placeholder="Leader in Me, Olimpiade"
                                value={data.tags_text}
                                onChange={(e) => setData('tags_text', e.target.value)}
                            />
                        </div>

                        <RichTextEditor
                            label="Isi Konten"
                            value={data.content_html}
                            onChange={(html) => setData('content_html', html)}
                            aiContext="artikel berita atau prestasi sekolah Avicenna"
                            error={errors.content_html}
                        />
                    </div>
                )}

                {activeTab === 'media' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setCoverPickerOpen(true)}
                                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-surface-700 text-xs font-semibold"
                            >
                                {data.featured_media_id
                                    ? `Gambar Sampul Terpilih (#${data.featured_media_id})`
                                    : 'Pilih Gambar Sampul'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setPdfPickerOpen(true)}
                                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-surface-700 text-xs font-semibold"
                            >
                                {data.attachment_media_id
                                    ? `Lampiran PDF Terpilih (#${data.attachment_media_id})`
                                    : 'Pilih Lampiran PDF Buletin (Opsional)'}
                            </button>
                        </div>

                        <FormInput
                            label="Alt Text Gambar Sampul"
                            value={data.featured_image_alt}
                            onChange={(e) => setData('featured_image_alt', e.target.value)}
                        />

                        <FormInput
                            label="Tautan Eksternal Flipbook / Google Drive (Opsional)"
                            type="url"
                            value={data.external_url}
                            onChange={(e) => setData('external_url', e.target.value)}
                        />
                    </div>
                )}

                {activeTab === 'seo' && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-slate-800 dark:text-white">
                                Ringkasan & Optimasi SEO
                            </p>
                            <button
                                type="button"
                                disabled={seoLoading}
                                onClick={handleGenerateSeo}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold disabled:opacity-60"
                            >
                                <i className="ph-duotone ph-sparkle text-sm" />
                                <span>{seoLoading ? 'Memproses...' : 'Generate SEO dengan Gemini AI'}</span>
                            </button>
                        </div>

                        <FormTextarea
                            label="Ringkasan (Excerpt)"
                            rows={3}
                            value={data.excerpt}
                            onChange={(e) => setData('excerpt', e.target.value)}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput
                                label="Meta Title"
                                value={data.meta_title}
                                onChange={(e) => setData('meta_title', e.target.value)}
                            />
                            <FormInput
                                label="Focus Keyword"
                                value={data.focus_keyword}
                                onChange={(e) => setData('focus_keyword', e.target.value)}
                            />
                        </div>

                        <FormTextarea
                            label="Meta Description"
                            rows={2}
                            value={data.meta_description}
                            onChange={(e) => setData('meta_description', e.target.value)}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-surface-700">
                            <FormSelect
                                label="Status Publikasi"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value as PostItem['status'])}
                                options={[
                                    { value: 'draft', label: 'Draft' },
                                    { value: 'scheduled', label: 'Terjadwal' },
                                    { value: 'published', label: 'Terbit (Published)' },
                                ]}
                            />
                            <div className="pt-5">
                                <FormSwitch
                                    label="Sorotan Beranda"
                                    checked={data.is_featured}
                                    onChange={(val) => setData('is_featured', val)}
                                />
                            </div>
                            {isSuperAdmin && (
                                <div className="pt-5">
                                    <FormSwitch
                                        label="Konten Yayasan (Semua Unit)"
                                        checked={data.is_global}
                                        onChange={(val) => setData('is_global', val)}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="pt-4 border-t border-slate-200 dark:border-surface-700 flex justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-6 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Artikel'}
                    </button>
                </div>
            </form>

            <MediaLibraryModal
                open={coverPickerOpen}
                collection="post"
                accept="image/jpeg,image/png,image/webp"
                onSelect={(asset) => {
                    setData('featured_media_id', asset.id);
                    if (asset.alt_text && !data.featured_image_alt) {
                        setData('featured_image_alt', asset.alt_text);
                    }
                }}
                onClose={() => setCoverPickerOpen(false)}
            />

            <MediaLibraryModal
                open={pdfPickerOpen}
                collection="bulletin"
                accept="application/pdf"
                onSelect={(asset) => setData('attachment_media_id', asset.id)}
                onClose={() => setPdfPickerOpen(false)}
            />
        </AdminLayout>
    );
}
