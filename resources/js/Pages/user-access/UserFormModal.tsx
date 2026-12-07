import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import ModalDialog from '@/components/overlays/ModalDialog';
import FormInput from '@/components/forms/FormInput';
import FormSelect from '@/components/forms/FormSelect';
import FormSwitch from '@/components/forms/FormSwitch';

export interface ManagedUserRow {
    id: number;
    name: string;
    email: string;
    job_title: string | null;
    default_unit_id: number | null;
    default_unit_name: string;
    education_level_id: number | null;
    education_level_name: string | null;
    is_active: boolean;
    last_login_at: string | null;
    roles: string[];
}

interface UserFormModalProps {
    open: boolean;
    editingUser: ManagedUserRow | null;
    availableRoles: string[];
    units: Array<{ id: number; code: string; name: string }>;
    levels: Array<{ id: number; school_unit_id: number; code: string; name: string }>;
    isSuperAdmin: boolean;
    onClose: () => void;
}

export default function UserFormModal({
    open,
    editingUser,
    availableRoles,
    units,
    levels,
    isSuperAdmin,
    onClose,
}: UserFormModalProps) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        job_title: '',
        default_unit_id: '' as string | number,
        education_level_id: '' as string | number,
        role: availableRoles[0] ?? 'admin_unit',
        is_active: true,
    });

    useEffect(() => {
        if (editingUser) {
            setData({
                name: editingUser.name,
                email: editingUser.email,
                password: '',
                job_title: editingUser.job_title ?? '',
                default_unit_id: editingUser.default_unit_id ?? '',
                education_level_id: editingUser.education_level_id ?? '',
                role: editingUser.roles[0] ?? 'admin_unit',
                is_active: editingUser.is_active,
            });
        } else {
            reset();
        }
    }, [editingUser, open]);

    const filteredLevels = levels.filter((lvl) =>
        data.default_unit_id ? lvl.school_unit_id === Number(data.default_unit_id) : true
    );

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (editingUser) {
            put(`/admin/users/${editingUser.id}`, { onSuccess: onClose });
        } else {
            post('/admin/users', { onSuccess: onClose });
        }
    };

    return (
        <ModalDialog
            open={open}
            title={editingUser ? `Edit Staf: ${editingUser.name}` : 'Tambah Staf Baru'}
            maxWidth="2xl"
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                        label="Nama Lengkap"
                        required
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        error={errors.name}
                    />
                    <FormInput
                        label="Email"
                        type="email"
                        required
                        disabled={Boolean(editingUser)}
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        error={errors.email}
                    />
                </div>

                {!editingUser && (
                    <FormInput
                        label="Kata Sandi Awal"
                        type="password"
                        required
                        helper="Minimal 8 karakter, kombinasi huruf besar, kecil, dan angka."
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        error={errors.password}
                    />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput
                        label="Jabatan"
                        value={data.job_title}
                        onChange={(e) => setData('job_title', e.target.value)}
                        error={errors.job_title}
                    />
                    <FormSelect
                        label="Role Akses"
                        value={data.role}
                        onChange={(e) => setData('role', e.target.value)}
                        options={availableRoles.map((role) => ({ value: role, label: role }))}
                        error={errors.role}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {isSuperAdmin && (
                        <FormSelect
                            label="Unit Sekolah Default"
                            value={data.default_unit_id}
                            onChange={(e) => setData('default_unit_id', e.target.value)}
                            placeholder="Pilih unit..."
                            options={units.map((u) => ({ value: u.id, label: u.name }))}
                            error={errors.default_unit_id}
                        />
                    )}
                    <FormSelect
                        label="Scope Jenjang (Khusus Admin Jenjang)"
                        value={data.education_level_id}
                        onChange={(e) => setData('education_level_id', e.target.value)}
                        placeholder="Semua jenjang di unit"
                        options={filteredLevels.map((l) => ({ value: l.id, label: l.name }))}
                        error={errors.education_level_id}
                    />
                </div>

                <FormSwitch
                    label="Akun Aktif"
                    description="Nonaktifkan untuk mencabut akses login tanpa menghapus histori Audit Trail."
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
                        {processing ? 'Menyimpan...' : 'Simpan Akun'}
                    </button>
                </div>
            </form>
        </ModalDialog>
    );
}
