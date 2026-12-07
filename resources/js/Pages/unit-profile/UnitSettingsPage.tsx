import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import FormInput from '@/components/forms/FormInput';
import FormTextarea from '@/components/forms/FormTextarea';
import FormSwitch from '@/components/forms/FormSwitch';

interface UnitSettingsProps {
    unitForm: {
        name: string;
        tagline: string;
        address: string;
        phone: string;
        whatsapp_number: string;
        email: string;
        ppdb_portal_url: string;
        accent_color: string;
    };
    settingsForm: {
        vision: string;
        mission: string[];
        hero_stats: Array<{ label: string; value: string }>;
        instagram_url: string;
        youtube_url: string;
        ai_assistant_enabled: boolean;
    };
}

export default function UnitSettingsPage({ unitForm, settingsForm }: UnitSettingsProps) {
    const { data, setData, put, processing, errors } = useForm({
        ...unitForm,
        ...settingsForm,
    });

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        put('/admin/settings');
    };

    const addMission = () => setData('mission', [...data.mission, '']);
    const updateMission = (index: number, value: string) => {
        const next = [...data.mission];
        next[index] = value;
        setData('mission', next);
    };
    const removeMission = (index: number) => {
        setData('mission', data.mission.filter((_, i) => i !== index));
    };

    const addStat = () => {
        if (data.hero_stats.length >= 4) return;
        setData('hero_stats', [...data.hero_stats, { label: '', value: '' }]);
    };
    const updateStat = (index: number, field: 'label' | 'value', val: string) => {
        const next = [...data.hero_stats];
        next[index] = { ...next[index], [field]: val };
        setData('hero_stats', next);
    };

    return (
        <AdminLayout>
            <Head title="Pengaturan Profil Unit" />

            <DashboardPageHeader
                title="Pengaturan Profil Unit"
                description="Kelola identitas kontak, visi & misi, statistik unggulan, serta preferensi AI Assistant."
                breadcrumbs={[{ label: 'Dashboard', href: '/admin' }, { label: 'Pengaturan Unit' }]}
            />

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 sm:p-6 shadow-soft space-y-4">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Identitas & Kontak Resmi Unit
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormInput
                            label="Nama Unit Sekolah"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            error={errors.name}
                            required
                        />
                        <FormInput
                            label="Warna Aksen Brand"
                            type="color"
                            value={data.accent_color}
                            onChange={(e) => setData('accent_color', e.target.value)}
                            error={errors.accent_color}
                            className="h-10 p-1"
                        />
                    </div>

                    <FormInput
                        label="Tagline Singkat"
                        value={data.tagline}
                        onChange={(e) => setData('tagline', e.target.value)}
                        error={errors.tagline}
                    />

                    <FormTextarea
                        label="Alamat Lengkap"
                        rows={3}
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        error={errors.address}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormInput
                            label="Nomor Telepon"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            error={errors.phone}
                        />
                        <FormInput
                            label="WhatsApp Resmi (628...)"
                            value={data.whatsapp_number}
                            onChange={(e) => setData('whatsapp_number', e.target.value)}
                            error={errors.whatsapp_number}
                        />
                        <FormInput
                            label="Email Resmi Unit"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            error={errors.email}
                        />
                        <FormInput
                            label="URL Portal PPDB"
                            type="url"
                            value={data.ppdb_portal_url}
                            onChange={(e) => setData('ppdb_portal_url', e.target.value)}
                            error={errors.ppdb_portal_url}
                        />
                        <FormInput
                            label="URL Instagram"
                            type="url"
                            value={data.instagram_url}
                            onChange={(e) => setData('instagram_url', e.target.value)}
                            error={errors.instagram_url}
                        />
                        <FormInput
                            label="URL YouTube"
                            type="url"
                            value={data.youtube_url}
                            onChange={(e) => setData('youtube_url', e.target.value)}
                            error={errors.youtube_url}
                        />
                    </div>
                </div>

                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 sm:p-6 shadow-soft space-y-4">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Visi, Misi, & Statistik
                        </h2>

                        <FormTextarea
                            label="Visi Unit"
                            rows={3}
                            value={data.vision}
                            onChange={(e) => setData('vision', e.target.value)}
                            error={errors.vision}
                        />

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                                    Daftar Misi
                                </span>
                                <button
                                    type="button"
                                    onClick={addMission}
                                    className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                                >
                                    + Tambah Misi
                                </button>
                            </div>
                            {data.mission.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={item}
                                        onChange={(e) => updateMission(idx, e.target.value)}
                                        className="flex-1 rounded-lg border border-slate-300 dark:border-surface-700 bg-white dark:bg-surface-900 px-3 py-2 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeMission(idx)}
                                        className="p-2 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                    >
                                        <i className="ph ph-trash text-base" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-2 pt-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                                    Statistik Sorotan (Maks. 4)
                                </span>
                                {data.hero_stats.length < 4 && (
                                    <button
                                        type="button"
                                        onClick={addStat}
                                        className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                                    >
                                        + Tambah Statistik
                                    </button>
                                )}
                            </div>
                            {data.hero_stats.map((stat, idx) => (
                                <div key={idx} className="grid grid-cols-5 gap-2">
                                    <input
                                        type="text"
                                        placeholder="Nilai (94%)"
                                        value={stat.value}
                                        onChange={(e) => updateStat(idx, 'value', e.target.value)}
                                        className="col-span-2 rounded-lg border border-slate-300 dark:border-surface-700 bg-white dark:bg-surface-900 px-3 py-2 text-sm"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Label"
                                        value={stat.label}
                                        onChange={(e) => updateStat(idx, 'label', e.target.value)}
                                        className="col-span-3 rounded-lg border border-slate-300 dark:border-surface-700 bg-white dark:bg-surface-900 px-3 py-2 text-sm"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 p-5 sm:p-6 shadow-soft space-y-4">
                        <FormSwitch
                            label="Aktifkan AI Assistant Internal (Gemini)"
                            description="Izinkan staf memakai asisten AI untuk draf konten, SEO, dan triase pesan."
                            checked={data.ai_assistant_enabled}
                            onChange={(val) => setData('ai_assistant_enabled', val)}
                        />

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-2.5 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Pengaturan Unit'}
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
