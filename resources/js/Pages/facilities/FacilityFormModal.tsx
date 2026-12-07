import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import ModalDialog from '@/components/overlays/ModalDialog';
import FormInput from '@/components/forms/FormInput';
import FormTextarea from '@/components/forms/FormTextarea';
import FormSwitch from '@/components/forms/FormSwitch';
import type { FacilityItem } from '@/types/school';

interface FacilityFormModalProps {
    open: boolean;
    facility: FacilityItem | null;
    onClose: () => void;
}

export default function FacilityFormModal({
    open,
    facility,
    onClose,
}: FacilityFormModalProps) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        category: 'Akademik',
        short_description: '',
        description_html: '',
        cover_image_url: '',
        sort_order: 1,
        is_active: true,
    });

    useEffect(() => {
        if (facility) {
            setData({
                name: facility.name,
                category: facility.category,
                short_description: facility.short_description ?? '',
                description_html: facility.description_html ?? '',
                cover_image_url: facility.cover_image_url ?? '',
                sort_order: facility.sort_order ?? 1,
                is_active: facility.is_active ?? true,
            });
        } else {
            reset();
        }
    }, [facility, open]);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (facility) {
            put(`/admin/facilities/${facility.id}`, { onSuccess: onClose });
        } else {
            post('/admin/facilities', { onSuccess: onClose });
        }
    };

    return (
        <ModalDialog
            open={open}
            title={facility ? 'Edit Fasilitas' : 'Tambah Fasilitas'}
            maxWidth="2xl"
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                        <FormInput
                            label="Nama Fasilitas"
                            required
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            error={errors.name}
                        />
                    </div>
                    <FormInput
                        label="Kategori"
                        required
                        value={data.category}
                        onChange={(e) => setData('category', e.target.value)}
                        error={errors.category}
                    />
                </div>

                <FormInput
                    label="Ringkasan Singkat"
                    value={data.short_description}
                    onChange={(e) => setData('short_description', e.target.value)}
                    error={errors.short_description}
                />

                <FormTextarea
                    label="Deskripsi Lengkap (HTML Tersanitasi)"
                    rows={4}
                    value={data.description_html}
                    onChange={(e) => setData('description_html', e.target.value)}
                    error={errors.description_html}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                        <FormInput
                            label="URL Foto Sampul (Opsional)"
                            value={data.cover_image_url}
                            onChange={(e) => setData('cover_image_url', e.target.value)}
                            error={errors.cover_image_url}
                        />
                    </div>
                    <FormInput
                        label="Urutan"
                        type="number"
                        value={data.sort_order}
                        onChange={(e) => setData('sort_order', Number(e.target.value))}
                        error={errors.sort_order}
                    />
                </div>

                <FormSwitch
                    label="Status Aktif"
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
                        {processing ? 'Menyimpan...' : 'Simpan Fasilitas'}
                    </button>
                </div>
            </form>
        </ModalDialog>
    );
}
