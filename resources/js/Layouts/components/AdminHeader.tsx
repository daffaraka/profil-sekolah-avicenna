import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { cn } from '@/lib/cn';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setMobileDrawerOpen, toggleDarkMode, toggleSidebarCollapsed } from '@/store/uiSlice';
import { setUnitSwitching } from '@/store/unitContextSlice';
import type { SharedInertiaProps } from '@/types/school';

export default function AdminHeader() {
    const { props } = usePage<SharedInertiaProps>();
    const dispatch = useAppDispatch();
    const darkMode = useAppSelector((state) => state.ui.darkMode);
    const switching = useAppSelector((state) => state.unitContext.switching);

    const user = props.auth.user;
    const activeUnit = props.activeUnit;
    const availableUnits = props.availableUnits ?? [];

    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onClickOutside = (event: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', onClickOutside);
        return () => document.removeEventListener('mousedown', onClickOutside);
    }, []);

    const handleUnitChange = (unitId: number) => {
        if (!activeUnit || unitId === activeUnit.id) {
            return;
        }
        dispatch(setUnitSwitching(true));
        router.post(
            '/admin/switch-unit',
            { school_unit_id: unitId },
            {
                preserveScroll: true,
                onFinish: () => dispatch(setUnitSwitching(false)),
            }
        );
    };

    const handleLogout = () => {
        setProfileOpen(false);
        router.post('/logout');
    };

    const initials = (user?.name ?? 'A')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-surface-800/95 backdrop-blur border-b border-slate-200 dark:border-surface-700 px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button
                    type="button"
                    onClick={() => dispatch(setMobileDrawerOpen(true))}
                    className="lg:hidden p-2.5 rounded-lg bg-slate-100 dark:bg-surface-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-surface-600"
                    aria-label="Buka navigasi"
                >
                    <i className="ph ph-list text-lg" />
                </button>

                <button
                    type="button"
                    onClick={() => dispatch(toggleSidebarCollapsed())}
                    className="hidden lg:inline-flex p-2.5 rounded-lg bg-slate-100 dark:bg-surface-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-surface-600 transition-colors"
                    aria-label="Ubah lebar sidebar"
                >
                    <i className="ph ph-list text-lg" />
                </button>

                {user?.is_super_admin && availableUnits.length > 0 ? (
                    <div className="flex items-center gap-2">
                        <span className="hidden sm:inline text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Unit:
                        </span>
                        <select
                            value={activeUnit?.id ?? ''}
                            disabled={switching}
                            onChange={(e) => handleUnitChange(Number(e.target.value))}
                            className="rounded-lg border-slate-200 dark:border-surface-700 bg-slate-50 dark:bg-surface-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:ring-brand-500 focus:border-brand-500 py-1.5 pr-8"
                            aria-label="Pilih unit sekolah"
                        >
                            {availableUnits.map((unit) => (
                                <option key={unit.id} value={unit.id}>
                                    {unit.name}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : (
                    activeUnit && (
                        <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 text-xs font-semibold truncate">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                            <span className="truncate">{activeUnit.name}</span>
                        </span>
                    )
                )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
                <button
                    type="button"
                    onClick={() => dispatch(toggleDarkMode())}
                    className="p-2.5 rounded-lg bg-slate-100 dark:bg-surface-700 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-surface-600 transition-colors"
                    title="Ubah tema warna"
                    aria-label="Ubah tema warna"
                >
                    <i className={cn('ph text-lg', darkMode ? 'ph-sun' : 'ph-moon')} />
                </button>

                <div className="relative" ref={profileRef}>
                    <button
                        type="button"
                        onClick={() => setProfileOpen((prev) => !prev)}
                        className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-surface-700 transition-colors"
                    >
                        <div className="w-8 h-8 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {initials}
                        </div>
                        <div className="hidden md:block text-left">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight max-w-[140px] truncate">
                                {user?.name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                                {user?.job_title ?? user?.roles?.[0] ?? 'Staf'}
                            </p>
                        </div>
                        <i
                            className={cn(
                                'ph ph-caret-down text-xs text-slate-400 transition-transform hidden md:inline',
                                profileOpen && 'rotate-180'
                            )}
                        />
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-surface-800 rounded-xl shadow-xl border border-slate-200 dark:border-surface-700 py-1.5 z-50">
                            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-surface-700">
                                <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                                    {user?.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {user?.email}
                                </p>
                            </div>
                            <Link
                                href="/"
                                onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-surface-700"
                            >
                                <i className="ph-duotone ph-globe text-base" />
                                <span>Situs Publik Unit</span>
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-left"
                            >
                                <i className="ph-duotone ph-sign-out text-base" />
                                <span>Keluar</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
