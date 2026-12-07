import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import FormInput from '@/components/forms/FormInput';
import FormSwitch from '@/components/forms/FormSwitch';
import RichTextEditor from '@/components/editor/RichTextEditor';
import MediaLibraryModal from '@/components/editor/MediaLibraryModal';
import { cn } from '@/lib/cn';
import type { EducationLevelDetail, EducationLevelSectionItem } from '@/types/school';

interface EducationLevelEditProps {
    level: EducationLevelDetail;
}

export default function EducationLevelEditPage({ level }: EducationLevelEditProps) {
    const [activeSectionKey, setActiveSectionKey] = useState(
        level.sections?.[0]?.section_key ?? 'mengapa'
    );
    const [photoPickerOpen, setPhotoPickerOpen] = useState(false);

    const { data, setData, put, processing, errors } = useForm({
        name: level.name,
        tagline: level.tagline ?? '',
        principal_name: level.principal_name ?? '',
        principal_photo_id: level.principal_photo_id,
        principal_greeting_html: level.principal_greeting_html ?? '',
        banner_media_id: level.banner_media_id,
        meta_title: level.meta_title ?? '',
        meta_description: level.meta_description ?? '',
        foundations_json: level.foundations_json ?? [
            { title: 'Akademik', description: '' },
            { title: 'Kepemimpinan', description: '' },
            { title: 'Budaya', description: '' },
        ],
        sections: (level.sections ?? []) as EducationLevelSectionItem[],
    });

    const activeSectionIdx = data.sections.findIndex((s) => s.section_key === activeSectionKey);
    const activeSection = data.sections[activeSectionIdx];

    const updateSection = (patch: Partial<EducationLevelSectionItem>) => {
        if (activeSectionIdx < 0) return;
        const next = [...data.sections];
        next[activeSectionIdx] = { ...next[activeSectionIdx], ...patch };
        setData('sections', next);
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        put(`/admin/jenjang/${level.id}`);
    };

    return (
        <AdminLayout>
            <Head title={`Edit ${level.name}`} />

            <DashboardPageHeader
                title={`Kelola ${level.name}`}
                description="Perbarui sambutan Kepala Sekolah, 3 Fondasi, dan seluruh tab konten jenjang."
                breadcrumbs={[
                    { label: 'Dashboard', href: '/admin' },
                    { label: 'Jenjang', href: '/admin/jenjang' },
                    { label: level.code.toUpperCase() },
                ]}
                actions={
                    <Link
                        href={`/jenjang/${level.slug}`}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-surface-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-surface-700"
                    >
                        Pratinjau Halaman Publik
                    </Link>
                }
            />

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 sm:p-6 shadow-soft space-y-4">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Profil & Sambutan Kepala Sekolah
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput
                                label="Nama Jenjang"
                                required
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                error={errors.name}
                            />
                            <FormInput
                                label="Nama & Gelar Kepala Sekolah"
                                value={data.principal_name}
                                onChange={(e) => setData('principal_name', e.target.value)}
                                error={errors.principal_name}
                            />
                        </div>

                        <FormInput
                            label="Tagline Jenjang"
                            value={data.tagline}
                            onChange={(e) => setData('tagline', e.target.value)}
                        />

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setPhotoPickerOpen(true)}
                                className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-surface-700 text-xs font-semibold"
                            >
                                {data.principal_photo_id
                                    ? `Foto Terpilih (#${data.principal_photo_id})`
                                    : 'Pilih Foto Kepala Sekolah'}
                            </button>
                            {data.principal_photo_id && (
                                <button
                                    type="button"
                                    onClick={() => setData('principal_photo_id', null)}
                                    className="text-xs text-rose-600 hover:underline"
                                >
                                    Hapus Foto
                                </button>
                            )}
                        </div>

                        <RichTextEditor
                            label="Sambutan Kepala Sekolah"
                            value={data.principal_greeting_html}
                            onChange={(html) => setData('principal_greeting_html', html)}
                            aiContext={`sambutan kepala sekolah untuk ${level.name}`}
                            mediaCollection="profile"
                        />
                    </div>

                    <div className="lg:col-span-5 bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 sm:p-6 shadow-soft space-y-4">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            3 Fondasi & SEO Jenjang
                        </h2>

                        {data.foundations_json.map((foundation, idx) => (
                            <div
                                key={idx}
                                className="p-3.5 rounded-lg bg-slate-50 dark:bg-surface-900 border border-slate-200 dark:border-surface-700 space-y-2"
                            >
                                <input
                                    type="text"
                                    value={foundation.title}
                                    onChange={(e) => {
                                        const next = [...data.foundations_json];
                                        next[idx] = { ...next[idx], title: e.target.value };
                                        setData('foundations_json', next);
                                    }}
                                    className="w-full rounded-lg border-slate-300 dark:border-surface-700 bg-white dark:bg-surface-800 text-sm font-bold"
                                />
                                <textarea
                                    rows={2}
                                    value={foundation.description}
                                    onChange={(e) => {
                                        const next = [...data.foundations_json];
                                        next[idx] = { ...next[idx], description: e.target.value };
                                        setData('foundations_json', next);
                                    }}
                                    className="w-full rounded-lg border-slate-300 dark:border-surface-700 bg-white dark:bg-surface-800 text-xs"
                                />
                            </div>
                        ))}

                        <FormInput
                            label="Meta Title SEO"
                            value={data.meta_title}
                            onChange={(e) => setData('meta_title', e.target.value)}
                        />
                        <FormInput
                            label="Meta Description SEO"
                            value={data.meta_description}
                            onChange={(e) => setData('meta_description', e.target.value)}
                        />
                    </div>
                </div>

                {data.sections.length > 0 && (
                    <div className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 sm:p-6 shadow-soft space-y-5">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Tab Informasi Jenjang
                        </h2>

                        <div className="flex flex-wrap gap-2">
                            {data.sections.map((sec) => (
                                <button
                                    key={sec.section_key}
                                    type="button"
                                    onClick={() => setActiveSectionKey(sec.section_key)}
                                    className={cn(
                                        'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                                        activeSectionKey === sec.section_key
                                            ? 'bg-brand-600 text-white border-brand-600'
                                            : 'bg-slate-50 dark:bg-surface-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-surface-700'
                                    )}
                                >
                                    {sec.title}
                                </button>
                            ))}
                        </div>

                        {activeSection && (
                            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-surface-700">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                    <FormInput
                                        label="Judul Tab"
                                        value={activeSection.title}
                                        onChange={(e) => updateSection({ title: e.target.value })}
                                    />
                                    <div className="pt-4">
                                        <FormSwitch
                                            label="Tampilkan Tab di Publik"
                                            checked={activeSection.is_active}
                                            onChange={(val) => updateSection({ is_active: val })}
                                        />
                                    </div>
                                </div>

                                <RichTextEditor
                                    label={`Konten ${activeSection.title}`}
                                    value={activeSection.content_html ?? ''}
                                    onChange={(html) => updateSection({ content_html: html })}
                                    aiContext={`bagian ${activeSection.title} pada halaman ${level.name}`}
                                />
                            </div>
                        )}
                    </div>
                )}

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-6 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Semua Perubahan Jenjang'}
                    </button>
                </div>
            </form>

            <MediaLibraryModal
                open={photoPickerOpen}
                collection="profile"
                accept="image/jpeg,image/png,image/webp"
                onSelect={(asset) => setData('principal_photo_id', asset.id)}
                onClose={() => setPhotoPickerOpen(false)}
            />
        </AdminLayout>
    );
}
