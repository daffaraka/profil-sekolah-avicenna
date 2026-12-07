import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import ModalDialog from '@/components/overlays/ModalDialog';
import FormInput from '@/components/forms/FormInput';
import FormTextarea from '@/components/forms/FormTextarea';
import FormSwitch from '@/components/forms/FormSwitch';
import type { HeroSlide } from '@/types/school';

interface HeroSlideFormModalProps {
    open: boolean;
    slide: HeroSlide | null;
    onClose: () => void;
}

export default function HeroSlideFormModal({
    open,
    slide,
    onClose,
}: HeroSlideFormModalProps) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        badge_text: '',
        title: '',
        highlight_text: '',
        subtitle: '',
        image_url: '',
        cta_label: '',
        cta_url: '',
        secondary_cta_label: '',
        secondary_cta_url: '',
        sort_order: 1,
        is_active: true,
    });

    useEffect(() => {
        if (slide) {
            setData({
                badge_text: slide.badge_text ?? '',
                title: slide.title,
                highlight_text: slide.highlight_text ?? '',
                subtitle: slide.subtitle ?? '',
                image_url: slide.image_url ?? '',
                cta_label: slide.cta_label ?? '',
                cta_url: slide.cta_url ?? '',
                secondary_cta_label: slide.secondary_cta_label ?? '',
                secondary_cta_url: slide.secondary_cta_url ?? '',
                sort_order: slide.sort_order,
                is_active: slide.is_active,
            });
        } else {
            reset();
        }
    }, [slide, open]);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (slide) {
            put(`/admin/hero-slides/${slide.id}`, { onSuccess: onClose });
        } else {
            post('/admin/hero-slides', { onSuccess: onClose });
        }
    };

    return (
        <ModalDialog
            open={open}
            title={slide ? 'Edit Hero Slide' : 'Tambah Hero Slide'}
            maxWidth="2xl"
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                        label="Badge Kecil"
                        placeholder="Indonesia Leadership School"
                        value={data.badge_text}
                        onChange={(e) => setData('badge_text', e.target.value)}
                        error={errors.badge_text}
                    />
                    <FormInput
                        label="Urutan Tampil"
                        type="number"
                        value={data.sort_order}
                        onChange={(e) => setData('sort_order', Number(e.target.value))}
                        error={errors.sort_order}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                        label="Judul Utama"
                        required
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        error={errors.title}
                    />
                    <FormInput
                        label="Teks Sorotan (Gradient)"
                        value={data.highlight_text}
                        onChange={(e) => setData('highlight_text', e.target.value)}
                        error={errors.highlight_text}
                    />
                </div>

                <FormTextarea
                    label="Subjudul / Deskripsi Singkat"
                    rows={3}
                    value={data.subtitle}
                    onChange={(e) => setData('subtitle', e.target.value)}
                    error={errors.subtitle}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                        label="Label Tombol Utama"
                        value={data.cta_label}
                        onChange={(e) => setData('cta_label', e.target.value)}
                    />
                    <FormInput
                        label="URL Tombol Utama"
                        value={data.cta_url}
                        onChange={(e) => setData('cta_url', e.target.value)}
                    />
                    <FormInput
                        label="Label Tombol Sekunder"
                        value={data.secondary_cta_label}
                        onChange={(e) => setData('secondary_cta_label', e.target.value)}
                    />
                    <FormInput
                        label="URL Tombol Sekunder"
                        value={data.secondary_cta_url}
                        onChange={(e) => setData('secondary_cta_url', e.target.value)}
                    />
                </div>

                <FormInput
                    label="URL Gambar Latar (Opsional)"
                    value={data.image_url}
                    onChange={(e) => setData('image_url', e.target.value)}
                />

                <FormSwitch
                    label="Tampilkan di Beranda"
                    checked={data.is_active}
                    onChange={(val) => setData('is_active', val)}
                />

                <div className="pt-2 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg border border-slate-300 dark:border-surface-700 text-sm font-medium"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Slide'}
                    </button>
                </div>
            </form>
        </ModalDialog>
    );
}
