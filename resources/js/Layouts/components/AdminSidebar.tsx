import { Link, usePage } from '@inertiajs/react';
import { cn } from '@/lib/cn';
import { ADMIN_SIDEBAR_SECTIONS } from '@/data/adminNavigation';
import type { SharedInertiaProps } from '@/types/school';
import SidebarNavList from './SidebarNavList';

interface AdminSidebarProps {
    collapsed: boolean;
    mobileOpen: boolean;
    onCloseMobile: () => void;
    onToggleCollapse: () => void;
}

export default function AdminSidebar({
    collapsed,
    mobileOpen,
    onCloseMobile,
    onToggleCollapse,
}: AdminSidebarProps) {
    const { url, props } = usePage<SharedInertiaProps>();
    const user = props.auth.user;
    const activeUnit = props.activeUnit;

    return (
        <>
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
                    onClick={onCloseMobile}
                    aria-hidden="true"
                />
            )}

            <aside
                className={cn(
                    'bg-brand-950 border-r border-brand-900/80 text-slate-100 flex flex-col shrink-0 transition-all duration-300',
                    'fixed inset-y-0 left-0 z-50 lg:sticky lg:top-0 lg:h-screen',
                    collapsed ? 'w-64 lg:w-20' : 'w-64 lg:w-64',
                    mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                )}
            >
                <div
                    className={cn(
                        'h-16 flex items-center border-b border-white/10 shrink-0',
                        collapsed ? 'px-4 lg:px-0 lg:justify-center justify-between' : 'px-5 justify-between'
                    )}
                >
                    <Link href="/admin" className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center font-extrabold text-lg shrink-0 shadow-sm">
                            A
                        </div>
                        {(!collapsed || mobileOpen) && (
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-white truncate">
                                    {activeUnit?.name ?? 'Avicenna'}
                                </p>
                                <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-300 truncate">
                                    Panel Unit Sekolah
                                </p>
                            </div>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={onCloseMobile}
                        className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
                        aria-label="Tutup menu"
                    >
                        <i className="ph ph-x text-lg" />
                    </button>
                </div>

                <SidebarNavList
                    sections={ADMIN_SIDEBAR_SECTIONS}
                    permissions={user?.permissions ?? []}
                    isSuperAdmin={Boolean(user?.is_super_admin)}
                    currentUrl={url}
                    collapsed={collapsed && !mobileOpen}
                    onNavigate={onCloseMobile}
                />

                <div className="p-3 border-t border-white/10 hidden lg:flex items-center justify-between">
                    <Link
                        href="/"
                        className={cn(
                            'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors',
                            collapsed && 'justify-center px-0 w-10 h-10 mx-auto'
                        )}
                        title="Lihat Situs Publik"
                    >
                        <i className="ph-duotone ph-globe text-lg shrink-0" />
                        {!collapsed && <span>Lihat Website</span>}
                    </Link>

                    {!collapsed && (
                        <button
                            type="button"
                            onClick={onToggleCollapse}
                            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                            title="Ringkaskan Sidebar"
                            aria-label="Ringkaskan Sidebar"
                        >
                            <i className="ph ph-caret-double-left text-base" />
                        </button>
                    )}
                </div>
            </aside>
        </>
    );
}
