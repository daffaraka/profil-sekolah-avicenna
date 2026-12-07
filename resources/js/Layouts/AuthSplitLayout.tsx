import React, { useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { useAppSelector } from '@/store/hooks';
import type { SharedInertiaProps } from '@/types/school';
import ToastContainer from '@/components/overlays/ToastContainer';

interface AuthSplitLayoutProps {
    children: React.ReactNode;
}

export default function AuthSplitLayout({ children }: AuthSplitLayoutProps) {
    const darkMode = useAppSelector((state) => state.ui.darkMode);
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
    }, [darkMode]);

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-surface-900 text-slate-800 dark:text-slate-100">
            <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 bg-brand-950 text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl" />

                <div className="relative z-10">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-brand-600 flex items-center justify-center font-black text-xl">
                            A
                        </div>
                        <div>
                            <p className="font-bold text-lg leading-tight">
                                {activeUnit?.name ?? 'Avicenna Leadership School'}
                            </p>
                            <p className="text-xs text-brand-300">Portal Pengelola Unit Sekolah</p>
                        </div>
                    </Link>
                </div>

                <div className="relative z-10 space-y-4 max-w-lg">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 text-brand-200 text-xs font-semibold">
                        <i className="ph-duotone ph-shield-check text-sm" />
                        <span>Single Sign-On Lintas Unit Avicenna</span>
                    </span>
                    <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight">
                        Kelola Profil, Jenjang, dan Layanan PPDB dalam Satu Sistem Terpadu.
                    </h1>
                    <p className="text-sm text-slate-300 leading-relaxed">
                        Akses aman berbasis peran untuk Jagakarsa, Cinere, dan Pamulang dengan jejak audit aktivitas yang tercatat penuh.
                    </p>
                </div>

                <p className="relative z-10 text-xs text-slate-400">
                    &copy; {new Date().getFullYear()} {props.siteSettings.foundation_name}
                </p>
            </div>

            <div className="lg:col-span-7 xl:col-span-6 flex items-center justify-center p-4 sm:p-8">
                <div className="w-full max-w-md bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 shadow-soft p-6 sm:p-8">
                    {children}
                </div>
            </div>

            <ToastContainer />
        </div>
    );
}
