import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/cn';
import type { SidebarNavItemConfig } from '@/types/dashboard';

interface SidebarNavItemProps {
    item: SidebarNavItemConfig;
    currentUrl: string;
    collapsed: boolean;
    onNavigate?: () => void;
}

function isRouteActive(currentUrl: string, href: string): boolean {
    const cleanCurrent = currentUrl.split('?')[0];
    if (href === '/admin') {
        return cleanCurrent === '/admin';
    }
    return cleanCurrent === href || cleanCurrent.startsWith(`${href}/`);
}

export default function SidebarNavItem({
    item,
    currentUrl,
    collapsed,
    onNavigate,
}: SidebarNavItemProps) {
    const hasChildren = Boolean(item.children && item.children.length > 0);
    const active = isRouteActive(currentUrl, item.href);
    const [expanded, setExpanded] = useState(active);

    if (hasChildren && !collapsed) {
        return (
            <div className="space-y-1">
                <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    className={cn(
                        'w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors',
                        active
                            ? 'bg-brand-600 text-white font-semibold shadow-sm'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                    )}
                >
                    <span className="flex items-center gap-3 min-w-0">
                        <i className={cn(item.icon, 'text-lg shrink-0')} />
                        <span className="truncate">{item.label}</span>
                    </span>
                    <i
                        className={cn(
                            'ph ph-caret-down text-sm transition-transform',
                            expanded && 'rotate-180'
                        )}
                    />
                </button>
                {expanded && item.children && (
                    <div className="pl-9 space-y-1">
                        {item.children.map((child) => {
                            const childActive = isRouteActive(currentUrl, child.href);
                            return (
                                <Link
                                    key={child.id}
                                    href={child.href}
                                    onClick={onNavigate}
                                    className={cn(
                                        'block px-3 py-2 rounded-lg text-xs transition-colors',
                                        childActive
                                            ? 'bg-brand-600 text-white font-semibold'
                                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                    )}
                                >
                                    {child.label}
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    }

    return (
        <Link
            href={item.href}
            title={collapsed ? item.label : undefined}
            onClick={onNavigate}
            className={cn(
                'flex items-center rounded-lg text-sm transition-colors',
                collapsed ? 'justify-center w-11 h-11 mx-auto' : 'px-3 py-2.5 gap-3',
                active
                    ? 'bg-brand-600 text-white font-semibold shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
            )}
        >
            <i className={cn(item.icon, 'text-xl shrink-0')} />
            {!collapsed && <span className="truncate flex-1">{item.label}</span>}
            {!collapsed && item.badge !== undefined && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white/15 text-white">
                    {item.badge}
                </span>
            )}
        </Link>
    );
}
