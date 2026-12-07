import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/cn';
import type { PublicNavItem } from '@/data/publicNavigation';
import type { AuthUser } from '@/types/school';

interface PublicMobileMenuProps {
    open: boolean;
    navItems: PublicNavItem[];
    currentUrl: string;
    authUser: AuthUser | null;
    onClose: () => void;
}

export default function PublicMobileMenu({
    open,
    navItems,
    currentUrl,
    authUser,
    onClose,
}: PublicMobileMenuProps) {
    const [expandedId, setExpandedId] = useState<string | null>('tentang');

    if (!open) {
        return null;
    }

    return (
        <div className="lg:hidden bg-white dark:bg-surface-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-1.5 shadow-lg">
            {navItems.map((item) => {
                const hasChildren = Boolean(item.children?.length);
                const isExpanded = expandedId === item.id;
                const isActive = item.activePrefixes?.some((prefix) =>
                    prefix === '/' ? currentUrl === '/' : currentUrl.startsWith(prefix)
                );

                if (!hasChildren && item.href) {
                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            onClick={onClose}
                            className={cn(
                                'block px-3.5 py-3 rounded-lg text-sm font-semibold transition-colors',
                                isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-800 dark:text-slate-100 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900'
                            )}
                        >
                            {item.label}
                        </Link>
                    );
                }

                return (
                    <div key={item.id} className="rounded-lg overflow-hidden">
                        <button
                            type="button"
                            onClick={() =>
                                setExpandedId((prev) => (prev === item.id ? null : item.id))
                            }
                            className={cn(
                                'w-full flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-semibold transition-colors',
                                isActive || isExpanded
                                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                    : 'text-slate-800 dark:text-slate-100 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900'
                            )}
                            aria-expanded={isExpanded}
                        >
                            <span>{item.label}</span>
                            <i
                                className={cn(
                                    'ph ph-caret-down text-sm transition-transform duration-200',
                                    isExpanded && 'rotate-180'
                                )}
                            />
                        </button>

                        {isExpanded && item.children && (
                            <div className="pl-4 pr-1 pt-1 pb-2 space-y-1">
                                {item.children.map((subItem) => {
                                    const subActive =
                                        !subItem.external &&
                                        !subItem.href.includes('#') &&
                                        (currentUrl === subItem.href ||
                                            currentUrl.startsWith(`${subItem.href}/`));

                                    const subClass = cn(
                                        'block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors',
                                        subActive
                                            ? 'bg-blue-600 text-white font-semibold'
                                            : 'text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white'
                                    );

                                    if (subItem.external) {
                                        return (
                                            <a
                                                key={subItem.label}
                                                href={subItem.href}
                                                target="_blank"
                                                rel="noreferrer"
                                                onClick={onClose}
                                                className={subClass}
                                            >
                                                {subItem.label}
                                            </a>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={subItem.label}
                                            href={subItem.href}
                                            onClick={onClose}
                                            className={subClass}
                                        >
                                            {subItem.label}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            })}

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <Link
                    href={authUser ? '/admin' : '/login'}
                    onClick={onClose}
                    className="flex items-center justify-center px-4 py-3 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-slate-900 dark:hover:bg-white dark:hover:text-slate-900 text-white transition-colors"
                >
                    {authUser ? 'Dashboard Admin' : 'Portal Staf'}
                </Link>
            </div>
        </div>
    );
}
