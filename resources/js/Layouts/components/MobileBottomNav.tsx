import { Link, usePage } from '@inertiajs/react';
import { cn } from '@/lib/cn';
import { MOBILE_BOTTOM_NAV_ITEMS } from '@/data/adminNavigation';
import type { SharedInertiaProps } from '@/types/school';

export default function MobileBottomNav() {
    const { url, props } = usePage<SharedInertiaProps>();
    const user = props.auth.user;
    const cleanUrl = url.split('?')[0];

    const visibleItems = MOBILE_BOTTOM_NAV_ITEMS.filter((item) => {
        if (!item.permission || user?.is_super_admin) {
            return true;
        }
        return user?.permissions?.includes(item.permission) ?? false;
    });

    if (visibleItems.length === 0) {
        return null;
    }

    return (
        <nav
            className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white/95 dark:bg-surface-800/95 backdrop-blur border-t border-slate-200 dark:border-surface-700 px-2 py-1.5 flex items-center justify-around"
            aria-label="Navigasi cepat mobile"
        >
            {visibleItems.map((item) => {
                const active =
                    item.href === '/admin'
                        ? cleanUrl === '/admin'
                        : cleanUrl === item.href || cleanUrl.startsWith(`${item.href}/`);

                return (
                    <Link
                        key={item.id}
                        href={item.href}
                        className={cn(
                            'flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-lg text-[11px] font-medium min-w-[60px] transition-colors',
                            active
                                ? 'bg-brand-600 text-white font-semibold'
                                : 'text-slate-600 dark:text-slate-300'
                        )}
                    >
                        <i className={cn(item.icon, 'text-lg')} />
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
