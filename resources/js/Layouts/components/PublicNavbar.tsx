import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/cn';
import type { PublicNavItem, PublicNavSubItem } from '@/data/publicNavigation';
import type { AuthUser } from '@/types/school';
import { AvicennaLogoMark, NavbarPartnerBadges } from './PublicBrandMarks';

interface PublicNavbarProps {
    navItems: PublicNavItem[];
    currentUrl: string;
    unitName: string;
    scrolled: boolean;
    darkMode: boolean;
    authUser: AuthUser | null;
    onToggleDarkMode: () => void;
}

function SubMenuLink({
    item,
    isActive,
    onSelect,
}: {
    item: PublicNavSubItem;
    isActive: boolean;
    onSelect: () => void;
}) {
    const baseClass = cn(
        'block px-3.5 py-2.5 rounded-lg text-[13px] font-medium transition-colors',
        isActive
            ? 'bg-blue-600 text-white font-semibold'
            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white'
    );

    if (item.external) {
        return (
            <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                onClick={onSelect}
                className={baseClass}
            >
                {item.label}
            </a>
        );
    }

    return (
        <Link href={item.href} onClick={onSelect} className={baseClass}>
            {item.label}
        </Link>
    );
}

export default function PublicNavbar({
    navItems,
    currentUrl,
    unitName,
    scrolled,
    darkMode,
    authUser,
    onToggleDarkMode,
}: PublicNavbarProps) {
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

    const isItemActive = (item: PublicNavItem): boolean => {
        if (!item.activePrefixes) {
            return false;
        }
        return item.activePrefixes.some((prefix) =>
            prefix === '/' ? currentUrl === '/' : currentUrl.startsWith(prefix)
        );
    };

    const isSubItemActive = (subItem: PublicNavSubItem): boolean => {
        if (subItem.external || subItem.href.includes('#')) {
            return false;
        }
        return currentUrl === subItem.href || currentUrl.startsWith(`${subItem.href}/`);
    };

    return (
        <div className="hidden lg:block sticky top-0 z-40 bg-white/95 dark:bg-surface-900/95 backdrop-blur border-y border-slate-200 dark:border-slate-800 shadow-sm">
            {scrolled && (
                <div className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/90 dark:bg-surface-950/70">
                    <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-1.5 flex items-center justify-between gap-4">
                        <div className="flex items-baseline gap-2 min-w-0">
                            <span className="font-[family-name:var(--font-condensed)] text-sm font-bold tracking-wider uppercase text-[#5B8EC9] dark:text-blue-400">
                                {unitName}
                            </span>
                            <span className="font-[family-name:var(--font-script)] text-base text-rose-500 dark:text-rose-400">
                                Leadership School
                            </span>
                        </div>
                        <NavbarPartnerBadges compact />
                    </div>
                </div>
            )}

            <div className="container mx-auto max-w-7xl px-4 sm:px-6 h-14 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="flex items-center justify-start">
                    <Link
                        href="/"
                        className={cn(
                            'inline-flex items-center gap-2 transition-all duration-200',
                            scrolled
                                ? 'opacity-100 translate-y-0'
                                : 'opacity-0 -translate-y-1 pointer-events-none'
                        )}
                        aria-hidden={!scrolled}
                        tabIndex={scrolled ? 0 : -1}
                    >
                        <AvicennaLogoMark compact />
                    </Link>
                </div>

                <nav className="flex justify-center" aria-label="Menu Utama">
                    <ul className="flex items-center justify-center">
                        {navItems.map((item) => {
                            const hasChildren = Boolean(item.children?.length);
                            const isOpen = openDropdownId === item.id;
                            const active = isItemActive(item);

                            const triggerClass = cn(
                                'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer text-center',
                                active
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : isOpen
                                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                      : 'text-slate-800 dark:text-slate-100 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900'
                            );

                            const caretClass = cn(
                                'ph ph-caret-down text-xs transition-transform duration-200',
                                active || isOpen
                                    ? 'text-current'
                                    : 'text-slate-400 group-hover:text-current',
                                isOpen && 'rotate-180'
                            );

                            return (
                                <li
                                    key={item.id}
                                    className="relative mx-1.5 xl:mx-2.5 flex items-center justify-center"
                                    onMouseEnter={() => hasChildren && setOpenDropdownId(item.id)}
                                    onMouseLeave={() => hasChildren && setOpenDropdownId(null)}
                                >
                                    {item.href && item.external ? (
                                        <a
                                            href={item.href}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={cn('group', triggerClass)}
                                        >
                                            <span>{item.label}</span>
                                            {hasChildren && <i className={caretClass} />}
                                        </a>
                                    ) : item.href ? (
                                        <Link href={item.href} className={cn('group', triggerClass)}>
                                            <span>{item.label}</span>
                                            {hasChildren && <i className={caretClass} />}
                                        </Link>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setOpenDropdownId((prev) =>
                                                    prev === item.id ? null : item.id
                                                )
                                            }
                                            aria-expanded={isOpen}
                                            className={cn('group', triggerClass)}
                                        >
                                            <span>{item.label}</span>
                                            {hasChildren && <i className={caretClass} />}
                                        </button>
                                    )}

                                    {hasChildren && isOpen && (
                                        <div className="absolute left-1/2 -translate-x-1/2 top-full pt-1.5 w-72 z-50 text-left">
                                            <div className="bg-white dark:bg-surface-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-1.5 space-y-0.5">
                                                {item.children?.map((subItem) => (
                                                    <SubMenuLink
                                                        key={subItem.label}
                                                        item={subItem}
                                                        isActive={isSubItemActive(subItem)}
                                                        onSelect={() => setOpenDropdownId(null)}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="flex items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={onToggleDarkMode}
                        className="p-2 rounded-lg text-amber-500 dark:text-amber-400 hover:bg-slate-900 hover:text-amber-300 dark:hover:bg-white dark:hover:text-slate-900 transition-colors"
                        aria-label="Toggle Dark Mode"
                    >
                        <i className={cn('ph-duotone text-lg', darkMode ? 'ph-sun' : 'ph-moon')} />
                    </button>

                    <Link
                        href={authUser ? '/admin' : '/login'}
                        className="inline-flex items-center px-3.5 py-1.5 bg-blue-600 hover:bg-slate-900 dark:hover:bg-white dark:hover:text-slate-900 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                        {authUser ? 'Dashboard' : 'Portal Staf'}
                    </Link>
                </div>
            </div>
        </div>
    );
}
