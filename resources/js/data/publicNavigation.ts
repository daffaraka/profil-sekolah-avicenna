import type { EducationLevelSummary } from '@/types/school';

export type NavAccentColor = 'amber' | 'rose' | 'blue';

export interface PublicNavSubItem {
    label: string;
    href: string;
    icon: string;
    color: NavAccentColor;
    external?: boolean;
}

export interface PublicNavItem {
    id: string;
    label: string;
    href: string | null;
    icon: string;
    color: NavAccentColor;
    external?: boolean;
    activePrefixes?: string[];
    children?: PublicNavSubItem[];
}

export const NAV_ICON_COLOR_CLASSES: Record<
    NavAccentColor,
    { icon: string; badge: string }
> = {
    amber: {
        icon: 'text-amber-500 dark:text-amber-400',
        badge: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/60',
    },
    rose: {
        icon: 'text-rose-600 dark:text-rose-400',
        badge: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/70 dark:border-rose-800/60',
    },
    blue: {
        icon: 'text-blue-600 dark:text-blue-400',
        badge: 'bg-blue-50 dark:bg-blue-950/50 border-blue-200/70 dark:border-blue-800/60',
    },
};

export function getPublicNavItems(
    academicYear: string,
    ppdbPortalUrl?: string | null,
    activeLevels: EducationLevelSummary[] = []
): PublicNavItem[] {
    const yearLabel = academicYear || '2026-2027';
    const ppdbUrl = ppdbPortalUrl || 'https://ppdb.sekolah-avicenna.sch.id/';
    const colors: NavAccentColor[] = ['amber', 'rose', 'blue'];

    const levelChildren: PublicNavSubItem[] =
        activeLevels.length > 0
            ? activeLevels.map((lvl, idx) => ({
                  label: lvl.code.toUpperCase(),
                  href: `/jenjang/${lvl.slug}`,
                  icon: 'ph-duotone ph-graduation-cap',
                  color: colors[idx % colors.length],
              }))
            : [
                  { label: 'TK', href: '/jenjang/tk', icon: 'ph-duotone ph-shapes', color: 'amber' },
                  { label: 'SD', href: '/jenjang/sd', icon: 'ph-duotone ph-book-open', color: 'rose' },
                  { label: 'SMP', href: '/jenjang/smp', icon: 'ph-duotone ph-atom', color: 'blue' },
                  { label: 'SMA', href: '/jenjang/sma', icon: 'ph-duotone ph-student', color: 'rose' },
              ];

    return [
        {
            id: 'home',
            label: 'Home',
            href: '/',
            icon: 'ph-duotone ph-house',
            color: 'blue',
            activePrefixes: ['/'],
        },
        {
            id: 'tentang',
            label: 'Tentang',
            href: null,
            icon: 'ph-duotone ph-buildings',
            color: 'amber',
            activePrefixes: ['/tentang', '/fasilitas', '/kontak'],
            children: [
                {
                    label: 'Visi dan Misi Avicenna Leadership School',
                    href: '/tentang',
                    icon: 'ph-duotone ph-compass',
                    color: 'blue',
                },
                {
                    label: 'Fasilitas',
                    href: '/fasilitas',
                    icon: 'ph-duotone ph-chalkboard-teacher',
                    color: 'amber',
                },
                {
                    label: 'Hubungi Kami',
                    href: '/kontak',
                    icon: 'ph-duotone ph-envelope-simple',
                    color: 'rose',
                },
            ],
        },
        {
            id: 'jenjang',
            label: 'Jenjang',
            href: null,
            icon: 'ph-duotone ph-graduation-cap',
            color: 'rose',
            activePrefixes: ['/jenjang'],
            children: levelChildren,
        },
        {
            id: 'kabar-avicenna',
            label: 'Kabar Avicenna',
            href: '/kabar',
            icon: 'ph-duotone ph-newspaper',
            color: 'blue',
            activePrefixes: ['/kabar', '/galeri'],
            children: [
                {
                    label: 'Berita',
                    href: '/kabar?type=news',
                    icon: 'ph-duotone ph-article',
                    color: 'blue',
                },
                {
                    label: 'Prestasi',
                    href: '/kabar?type=achievement',
                    icon: 'ph-duotone ph-trophy',
                    color: 'amber',
                },
                {
                    label: 'Gallery',
                    href: '/galeri',
                    icon: 'ph-duotone ph-images',
                    color: 'rose',
                },
                {
                    label: 'Buletin',
                    href: '/kabar?type=bulletin',
                    icon: 'ph-duotone ph-book-bookmark',
                    color: 'blue',
                },
            ],
        },
        {
            id: 'ppdb',
            label: 'PPDB',
            href: '/ppdb',
            icon: 'ph-duotone ph-user-plus',
            color: 'amber',
            activePrefixes: ['/ppdb'],
            children: [
                {
                    label: `Info & Brosur PPDB ${yearLabel}`,
                    href: '/ppdb',
                    icon: 'ph-duotone ph-file-pdf',
                    color: 'amber',
                },
                {
                    label: `Pendaftaran PPDB Online ${yearLabel}`,
                    href: ppdbUrl,
                    icon: 'ph-duotone ph-note-pencil',
                    color: 'rose',
                    external: true,
                },
            ],
        },
    ];
}
