import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AuthSplitLayout from '@/Layouts/AuthSplitLayout';
import FormInput from '@/components/forms/FormInput';
import TurnstileWidget from '@/components/security/TurnstileWidget';
import type { SharedInertiaProps } from '@/types/school';

export default function AuthLoginPage() {
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
        cf_turnstile_response: '',
    });

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        post('/login');
    };

    return (
        <AuthSplitLayout>
            <Head title={`Masuk Portal Admin - ${activeUnit?.name ?? 'Avicenna'}`} />

            <div className="mb-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-semibold mb-3">
                    <span>{activeUnit?.name ?? 'Avicenna School'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    Masuk ke Dashboard Unit
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Gunakan akun staf resmi Anda untuk mengelola konten dan layanan sekolah.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <FormInput
                    label="Email Resmi"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nama@sekolah-avicenna.sch.id"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                />

                <FormInput
                    label="Kata Sandi"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                />

                <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="rounded border-slate-300 dark:border-surface-700 text-brand-600 focus:ring-brand-500"
                        />
                        <span>Ingat sesi lintas subdomain</span>
                    </label>
                </div>

                <TurnstileWidget
                    siteKey={props.turnstileSiteKey}
                    onVerify={(token) => setData('cf_turnstile_response', token)}
                    error={errors.cf_turnstile_response}
                />

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full py-2.5 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
                >
                    {processing ? 'Memverifikasi...' : 'Masuk Dashboard'}
                </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-surface-700 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <Link href="/" className="hover:text-brand-600 dark:hover:text-brand-400 font-medium">
                    &larr; Kembali ke Beranda
                </Link>
                <span>Terproteksi Audit Trail</span>
            </div>
        </AuthSplitLayout>
    );
}
