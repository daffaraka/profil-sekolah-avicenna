import type { SidebarSectionConfig } from '@/types/dashboard';

export const ADMIN_SIDEBAR_SECTIONS: SidebarSectionConfig[] = [
    {
        id: 'overview',
        title: 'Utama',
        items: [
            {
                id: 'dashboard',
                label: 'Dashboard',
                href: '/admin',
                icon: 'ph-duotone ph-squares-four',
                permission: 'dashboard.view',
            },
            {
                id: 'messages',
                label: 'Kotak Masuk',
                href: '/admin/messages',
                icon: 'ph-duotone ph-envelope-simple',
                permission: 'messages.view',
            },
        ],
    },
    {
        id: 'content',
        title: 'Konten & Akademik',
        items: [
            {
                id: 'jenjang',
                label: 'Jenjang Pendidikan',
                href: '/admin/jenjang',
                icon: 'ph-duotone ph-graduation-cap',
                permission: 'jenjang.manage',
            },
            {
                id: 'posts',
                label: 'Kabar Avicenna',
                href: '/admin/posts',
                icon: 'ph-duotone ph-newspaper',
                permission: 'posts.manage',
            },
            {
                id: 'gallery',
                label: 'Galeri Kegiatan',
                href: '/admin/gallery',
                icon: 'ph-duotone ph-image-square',
                permission: 'gallery.manage',
            },
            {
                id: 'media',
                label: 'Media Library',
                href: '/admin/media',
                icon: 'ph-duotone ph-folder-open',
                permission: 'media.manage',
            },
            {
                id: 'ppdb',
                label: 'PPDB & Brosur',
                href: '/admin/ppdb',
                icon: 'ph-duotone ph-file-pdf',
                permission: 'ppdb.manage',
            },
        ],
    },
    {
        id: 'profile',
        title: 'Profil Unit',
        items: [
            {
                id: 'settings',
                label: 'Pengaturan Unit',
                href: '/admin/settings',
                icon: 'ph-duotone ph-sliders-horizontal',
                permission: 'settings.manage',
            },
            {
                id: 'hero-slides',
                label: 'Hero Slider',
                href: '/admin/hero-slides',
                icon: 'ph-duotone ph-images',
                permission: 'hero.manage',
            },
            {
                id: 'facilities',
                label: 'Fasilitas Sekolah',
                href: '/admin/facilities',
                icon: 'ph-duotone ph-buildings',
                permission: 'facilities.manage',
            },
        ],
    },
    {
        id: 'governance',
        title: 'Akses & Audit',
        items: [
            {
                id: 'users',
                label: 'Staf & Hak Akses',
                href: '/admin/users',
                icon: 'ph-duotone ph-users-three',
                permission: 'users.manage',
            },
            {
                id: 'audit-logs',
                label: 'Audit Trail',
                href: '/admin/audit-logs',
                icon: 'ph-duotone ph-shield-check',
                permission: 'audit.view',
            },
        ],
    },
];

export const MOBILE_BOTTOM_NAV_ITEMS = [
    { id: 'dashboard', label: 'Beranda', href: '/admin', icon: 'ph-duotone ph-squares-four', permission: 'dashboard.view' },
    { id: 'posts', label: 'Kabar', href: '/admin/posts', icon: 'ph-duotone ph-newspaper', permission: 'posts.manage' },
    { id: 'messages', label: 'Pesan', href: '/admin/messages', icon: 'ph-duotone ph-envelope-simple', permission: 'messages.view' },
    { id: 'ppdb', label: 'PPDB', href: '/admin/ppdb', icon: 'ph-duotone ph-file-pdf', permission: 'ppdb.manage' },
];
