import { cn } from '@/lib/cn';
import type { SidebarSectionConfig } from '@/types/dashboard';
import SidebarNavItem from './SidebarNavItem';

interface SidebarNavListProps {
    sections: SidebarSectionConfig[];
    permissions: string[];
    isSuperAdmin: boolean;
    currentUrl: string;
    collapsed: boolean;
    onNavigate?: () => void;
}

export default function SidebarNavList({
    sections,
    permissions,
    isSuperAdmin,
    currentUrl,
    collapsed,
    onNavigate,
}: SidebarNavListProps) {
    const canView = (permission?: string): boolean => {
        if (!permission || isSuperAdmin) {
            return true;
        }
        return permissions.includes(permission);
    };

    return (
        <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6 sidebar-scroll">
            {sections.map((section) => {
                const visibleItems = section.items.filter((item) => canView(item.permission));
                if (visibleItems.length === 0) {
                    return null;
                }

                return (
                    <div key={section.id} className="space-y-1.5">
                        <div
                            className={cn(
                                'flex items-center gap-2',
                                collapsed ? 'justify-center' : 'px-3'
                            )}
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0" />
                            {!collapsed && (
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    {section.title}
                                </span>
                            )}
                        </div>
                        <div className="space-y-1">
                            {visibleItems.map((item) => (
                                <SidebarNavItem
                                    key={item.id}
                                    item={item}
                                    currentUrl={currentUrl}
                                    collapsed={collapsed}
                                    onNavigate={onNavigate}
                                />
                            ))}
                        </div>
                    </div>
                );
            })}
        </nav>
    );
}
