export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastNotification {
    id: string;
    variant: ToastVariant;
    message: string;
}

export interface SidebarNavChild {
    id: string;
    label: string;
    href: string;
    permission?: string;
}

export interface SidebarNavItemConfig {
    id: string;
    label: string;
    href: string;
    icon: string;
    permission?: string;
    badge?: number | string;
    children?: SidebarNavChild[];
}

export interface SidebarSectionConfig {
    id: string;
    title: string;
    items: SidebarNavItemConfig[];
}

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

export interface FilterPillOption {
    value: string;
    label: string;
    count?: number;
}
