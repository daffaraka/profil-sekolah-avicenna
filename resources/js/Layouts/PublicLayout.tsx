import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getPublicNavItems } from '@/data/publicNavigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { pushToast, toggleDarkMode } from '@/store/uiSlice';
import type { SharedInertiaProps } from '@/types/school';
import ToastContainer from '@/components/overlays/ToastContainer';
import { AvicennaLogoMark } from './components/PublicBrandMarks';
import PublicHeader from './components/PublicHeader';
import PublicMobileMenu from './components/PublicMobileMenu';
import PublicNavbar from './components/PublicNavbar';

interface PublicLayoutProps {
    children: React.ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps) {
    const dispatch = useAppDispatch();
    const darkMode = useAppSelector((state) => state.ui.darkMode);
    const { url, props } = usePage<SharedInertiaProps>();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const activeUnit = props.activeUnit;
    const authUser = props.auth.user;
    const navItems = getPublicNavItems(
        props.siteSettings.academic_year,
        activeUnit?.ppdb_portal_url,
        props.activeLevels
    );

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
    }, [darkMode]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 120);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (props.flash?.success) {
            dispatch(pushToast({ variant: 'success', message: props.flash.success }));
        }
        if (props.flash?.error) {
            dispatch(pushToast({ variant: 'error', message: props.flash.error }));
        }
    }, [dispatch, props.flash?.success, props.flash?.error]);

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans antialiased transition-colors duration-300">
            <header className="relative z-50">
                <PublicHeader
                    activeUnit={activeUnit}
                    darkMode={darkMode}
                    mobileMenuOpen={mobileMenuOpen}
                    onToggleDarkMode={() => dispatch(toggleDarkMode())}
                    onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
                />
                <PublicMobileMenu
                    open={mobileMenuOpen}
                    navItems={navItems}
                    currentUrl={url}
                    authUser={authUser}
                    onClose={() => setMobileMenuOpen(false)}
                />
            </header>

            <PublicNavbar
                navItems={navItems}
                currentUrl={url}
                unitName={activeUnit?.name ?? 'Avicenna Jagakarsa'}
                scrolled={scrolled}
                darkMode={darkMode}
                authUser={authUser}
                onToggleDarkMode={() => dispatch(toggleDarkMode())}
            />

            <main className="flex-1">{children}</main>

            <footer className="bg-black border-t border-slate-800 pt-16 pb-8 text-center">
                <div className="container mx-auto px-6 max-w-7xl">
                    <AvicennaLogoMark compact className="mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">
                        {activeUnit?.name ?? 'Avicenna Leadership School'}
                    </h3>
                    <p className="text-slate-400 text-sm mb-6 max-w-xl mx-auto">
                        {activeUnit?.address ??
                            'Sekolah Swasta Unggulan berbasis kepemimpinan, sains, dan teknologi.'}
                    </p>

                    <div className="flex items-center justify-center gap-4 mb-10">
                        <a
                            href={props.siteSettings.instagram_url}
                            target="_blank"
                            rel="noreferrer"
                            className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-amber-400 hover:bg-blue-900/50 hover:text-blue-400 transition-colors"
                            aria-label="Instagram"
                        >
                            <i className="ph-duotone ph-instagram-logo text-xl" />
                        </a>
                        <a
                            href={props.siteSettings.youtube_url}
                            target="_blank"
                            rel="noreferrer"
                            className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-rose-400 hover:bg-rose-900/50 hover:text-rose-300 transition-colors"
                            aria-label="YouTube"
                        >
                            <i className="ph-duotone ph-youtube-logo text-xl" />
                        </a>
                        <Link
                            href="/kontak"
                            className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-blue-400 hover:bg-blue-900/50 hover:text-blue-300 transition-colors"
                            aria-label="Kontak Unit"
                        >
                            <i className="ph-duotone ph-envelope-simple text-xl" />
                        </Link>
                    </div>

                    <div className="pt-8 border-t border-slate-800 text-xs sm:text-sm text-slate-500">
                        Copyright &copy; {props.siteSettings.copyright_start_year} -{' '}
                        {new Date().getFullYear()} {props.siteSettings.foundation_name}. All rights
                        reserved.
                    </div>
                </div>
            </footer>

            <ToastContainer />
        </div>
    );
}
