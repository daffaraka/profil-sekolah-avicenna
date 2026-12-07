import { Link } from '@inertiajs/react';
import { cn } from '@/lib/cn';
import type { SchoolUnit } from '@/types/school';
import { AvicennaLogoMark, LeaderInMeSeal, NavbarPartnerBadges } from './PublicBrandMarks';

interface PublicHeaderProps {
    activeUnit: SchoolUnit | null;
    darkMode: boolean;
    mobileMenuOpen: boolean;
    onToggleDarkMode: () => void;
    onToggleMobileMenu: () => void;
}

export default function PublicHeader({
    activeUnit,
    darkMode,
    mobileMenuOpen,
    onToggleDarkMode,
    onToggleMobileMenu,
}: PublicHeaderProps) {
    const unitTitle = (activeUnit?.name ?? 'Avicenna Jagakarsa').toUpperCase();

    return (
        <div className="bg-white dark:bg-surface-900 transition-colors duration-300">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-2.5 lg:py-3.5">
                {/* Mobile & Tablet Compact Header */}
                <div className="flex lg:hidden items-center justify-between gap-3">
                    <Link href="/" className="flex items-center gap-2.5 min-w-0">
                        <AvicennaLogoMark compact />
                        <div className="min-w-0">
                            <span className="block font-[family-name:var(--font-condensed)] text-lg sm:text-xl font-bold tracking-wide text-blue-600 dark:text-blue-400 truncate leading-none">
                                {unitTitle}
                            </span>
                            <span className="block font-[family-name:var(--font-script)] text-base sm:text-lg text-rose-500 dark:text-rose-400 leading-tight">
                                Leadership School
                            </span>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={onToggleDarkMode}
                            className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-amber-500 dark:text-amber-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                            aria-label="Toggle Dark Mode"
                        >
                            <i className={cn('ph-duotone text-xl', darkMode ? 'ph-sun' : 'ph-moon')} />
                        </button>

                        <button
                            type="button"
                            onClick={onToggleMobileMenu}
                            className="p-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                            aria-label="Buka menu navigasi"
                            aria-expanded={mobileMenuOpen}
                        >
                            <i className={cn('ph text-xl', mobileMenuOpen ? 'ph-x' : 'ph-list')} />
                        </button>
                    </div>
                </div>

                {/* Desktop Brand Banner Header */}
                <div className="hidden lg:grid lg:grid-cols-12 items-center gap-4">
                    <div className="lg:col-span-3 flex justify-start">
                        <Link href="/" className="hover:opacity-90 transition-opacity">
                            <AvicennaLogoMark />
                        </Link>
                    </div>

                    <div className="lg:col-span-6 flex flex-col items-center text-center">
                        <Link href="/" className="group inline-block w-full max-w-xl">
                            <h1 className="font-[family-name:var(--font-condensed)] text-[28px] xl:text-[35px] font-bold tracking-[0.04em] text-[#5B8EC9] dark:text-blue-400 leading-none">
                                {unitTitle}
                            </h1>
                            <div className="w-full h-[1.5px] bg-amber-400/90 my-2" />
                            <p className="font-[family-name:var(--font-script)] text-2xl xl:text-[27px] text-rose-500 dark:text-rose-400 leading-none">
                                Leadership School
                            </p>
                        </Link>
                    </div>

                    <div className="lg:col-span-3 flex flex-col items-end justify-center gap-1.5">
                        <div className="flex flex-col items-center gap-1.5">
                            <LeaderInMeSeal />
                            <NavbarPartnerBadges compact className="scale-90 origin-top" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
