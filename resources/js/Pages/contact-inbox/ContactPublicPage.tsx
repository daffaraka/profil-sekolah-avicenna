import React from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import FormInput from '@/components/forms/FormInput';
import FormSelect from '@/components/forms/FormSelect';
import FormTextarea from '@/components/forms/FormTextarea';
import TurnstileWidget from '@/components/security/TurnstileWidget';
import type { SharedInertiaProps } from '@/types/school';

export default function ContactPublicPage() {
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;
    const levels = props.activeLevels ?? [];

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        education_level_id: '',
        inquiry_type: 'ppdb',
        subject: '',
        message: '',
        cf_turnstile_response: '',
    });

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        post('/kontak', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    const whatsappHref = activeUnit?.whatsapp_number
        ? `https://wa.me/${activeUnit.whatsapp_number}?text=${encodeURIComponent(
              `Halo Admin ${activeUnit.name}, saya ingin menanyakan informasi pendaftaran.`
          )}`
        : null;

    return (
        <PublicLayout>
            <Head title={`Hubungi Kami - ${activeUnit?.name ?? 'Avicenna'}`} />

            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        <div className="lg:col-span-5 space-y-6">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold">
                                Layanan Informasi Unit
                            </span>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                                Hubungi {activeUnit?.name}
                            </h1>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                Tim admisi dan humas kami siap membantu pertanyaan seputar PPDB, kurikulum, kunjungan sekolah, maupun kerja sama.
                            </p>

                            <div className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 space-y-5 shadow-soft">
                                <div className="flex items-start gap-3.5">
                                    <i className="ph-duotone ph-map-pin text-2xl text-blue-600 dark:text-blue-400 shrink-0" />
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">Alamat</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">
                                            {activeUnit?.address}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3.5">
                                    <i className="ph-duotone ph-phone text-2xl text-blue-600 dark:text-blue-400 shrink-0" />
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">Telepon</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">
                                            {activeUnit?.phone}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3.5">
                                    <i className="ph-duotone ph-envelope-simple text-2xl text-blue-600 dark:text-blue-400 shrink-0" />
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">Email Resmi</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-0.5">
                                            {activeUnit?.email}
                                        </p>
                                    </div>
                                </div>

                                {whatsappHref && (
                                    <a
                                        href={whatsappHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors"
                                    >
                                        <i className="ph-duotone ph-whatsapp-logo text-xl" />
                                        <span>Chat WhatsApp Unit</span>
                                    </a>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-7">
                            <form
                                onSubmit={handleSubmit}
                                className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-soft space-y-4"
                            >
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    Kirim Pesan Langsung
                                </h2>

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
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        error={errors.email}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <FormInput
                                        label="Nomor HP / WhatsApp"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                        error={errors.phone}
                                    />
                                    <FormSelect
                                        label="Topik Pertanyaan"
                                        value={data.inquiry_type}
                                        onChange={(e) => setData('inquiry_type', e.target.value)}
                                        options={[
                                            { value: 'ppdb', label: 'Informasi PPDB' },
                                            { value: 'akademik', label: 'Akademik & Kurikulum' },
                                            { value: 'kunjungan', label: 'Kunjungan Sekolah' },
                                            { value: 'karir', label: 'Karir / SDM' },
                                            { value: 'lainnya', label: 'Lainnya' },
                                        ]}
                                        error={errors.inquiry_type}
                                    />
                                    <FormSelect
                                        label="Jenjang Tujuan"
                                        value={data.education_level_id}
                                        onChange={(e) => setData('education_level_id', e.target.value)}
                                        placeholder="Umum / Semua Jenjang"
                                        options={levels.map((lvl) => ({
                                            value: lvl.id,
                                            label: lvl.name,
                                        }))}
                                        error={errors.education_level_id}
                                    />
                                </div>

                                <FormInput
                                    label="Subjek Pesan"
                                    required
                                    value={data.subject}
                                    onChange={(e) => setData('subject', e.target.value)}
                                    error={errors.subject}
                                />

                                <FormTextarea
                                    label="Isi Pesan"
                                    rows={4}
                                    required
                                    value={data.message}
                                    onChange={(e) => setData('message', e.target.value)}
                                    error={errors.message}
                                />

                                <TurnstileWidget
                                    siteKey={props.turnstileSiteKey}
                                    onVerify={(token) => setData('cf_turnstile_response', token)}
                                    error={errors.cf_turnstile_response}
                                />

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition-colors disabled:opacity-60"
                                >
                                    {processing ? 'Mengirim Pesan...' : 'Kirim Pesan Sekarang'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
