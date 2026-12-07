import { Head, Link, usePage } from '@inertiajs/react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import AdminLayout from '@/Layouts/AdminLayout';
import DashboardPageHeader from '@/components/dashboard/DashboardPageHeader';
import StatCard from '@/components/dashboard/StatCard';
import ChartCard from '@/components/dashboard/ChartCard';
import ActivityTimeline, { type TimelineEntry } from '@/components/dashboard/ActivityTimeline';
import StatusPill from '@/components/pills/StatusPill';
import { useAppSelector } from '@/store/hooks';
import type { AuditLogItem, ContactMessageItem, SharedInertiaProps } from '@/types/school';

interface DashboardOverviewProps {
    stats: {
        total_messages: number;
        unread_messages: number;
        active_facilities: number;
        active_levels: number;
        active_slides: number;
    };
    inquiryDistribution: Record<string, number>;
    recentMessages: ContactMessageItem[];
    recentAudits: AuditLogItem[];
}

export default function DashboardOverviewPage({
    stats,
    inquiryDistribution,
    recentMessages,
    recentAudits,
}: DashboardOverviewProps) {
    const { props } = usePage<SharedInertiaProps>();
    const darkMode = useAppSelector((state) => state.ui.darkMode);
    const activeUnit = props.activeUnit;

    const donutSeries = [
        inquiryDistribution.ppdb ?? 0,
        inquiryDistribution.akademik ?? 0,
        inquiryDistribution.kunjungan ?? 0,
        inquiryDistribution.karir ?? 0,
        inquiryDistribution.lainnya ?? 0,
    ];

    const donutOptions: ApexOptions = {
        labels: ['PPDB', 'Akademik', 'Kunjungan', 'Karir', 'Lainnya'],
        chart: {
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            background: 'transparent',
            foreColor: darkMode ? '#cbd5e1' : '#475569',
        },
        theme: { mode: darkMode ? 'dark' : 'light' },
        colors: ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#6366f1'],
        dataLabels: { enabled: false },
        stroke: { show: false },
        legend: { position: 'bottom', fontSize: '12px' },
        plotOptions: {
            pie: {
                donut: {
                    size: '70%',
                    labels: {
                        show: true,
                        total: { show: true, label: 'Total Pesan', fontSize: '12px' },
                    },
                },
            },
        },
    };

    const timelineItems: TimelineEntry[] = recentAudits.map((log) => ({
        id: log.id,
        title: `${log.actor_name ?? 'Sistem'} · ${log.module}`,
        description: log.description,
        meta: new Date(log.created_at).toLocaleString('id-ID'),
        tone: log.action === 'login_failed' || log.action === 'deleted' ? 'rose' : 'brand',
    }));

    return (
        <AdminLayout>
            <Head title={`Dashboard - ${activeUnit?.name ?? 'Avicenna'}`} />

            <DashboardPageHeader
                title={`Ringkasan ${activeUnit?.name ?? 'Unit Sekolah'}`}
                description={activeUnit?.tagline ?? 'Pantau layanan kontak, fasilitas, dan aktivitas unit secara real-time.'}
                actions={
                    <Link
                        href="/admin/settings"
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition-colors"
                    >
                        Pengaturan Unit
                    </Link>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Pesan Belum Dibaca"
                    value={stats.unread_messages}
                    icon="ph-duotone ph-envelope-simple"
                    tone="amber"
                    helper={`Total ${stats.total_messages} pesan masuk`}
                />
                <StatCard
                    label="Jenjang Aktif"
                    value={stats.active_levels}
                    icon="ph-duotone ph-graduation-cap"
                    tone="brand"
                    helper={props.activeLevels.map((l) => l.code.toUpperCase()).join(' · ')}
                />
                <StatCard
                    label="Fasilitas Aktif"
                    value={stats.active_facilities}
                    icon="ph-duotone ph-buildings"
                    tone="emerald"
                    helper="Tampil di profil unit"
                />
                <StatCard
                    label="Hero Slide Aktif"
                    value={stats.active_slides}
                    icon="ph-duotone ph-images"
                    tone="indigo"
                    helper="Banner utama beranda"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <ChartCard
                    title="Pesan Masuk Terbaru"
                    subtitle="Permintaan informasi dari formulir kontak publik"
                    className="lg:col-span-8"
                    actions={
                        <Link
                            href="/admin/messages"
                            className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                        >
                            Lihat Semua
                        </Link>
                    }
                >
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-surface-700 text-xs uppercase text-slate-500">
                                    <th className="py-2.5 pr-3">Pengirim</th>
                                    <th className="py-2.5 px-3">Subjek</th>
                                    <th className="py-2.5 px-3">Kategori</th>
                                    <th className="py-2.5 pl-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-surface-700">
                                {recentMessages.map((msg) => (
                                    <tr key={msg.id}>
                                        <td className="py-3 pr-3">
                                            <p className="font-semibold text-slate-800 dark:text-slate-100">{msg.name}</p>
                                            <p className="text-xs text-slate-500">{msg.email}</p>
                                        </td>
                                        <td className="py-3 px-3 text-slate-700 dark:text-slate-200 max-w-xs truncate">
                                            {msg.subject}
                                        </td>
                                        <td className="py-3 px-3 uppercase text-xs font-semibold text-slate-500">
                                            {msg.inquiry_type}
                                        </td>
                                        <td className="py-3 pl-3">
                                            <StatusPill
                                                label={msg.status}
                                                tone={msg.status === 'unread' ? 'amber' : msg.status === 'replied' ? 'emerald' : 'blue'}
                                            />
                                        </td>
                                    </tr>
                                ))}
                                {recentMessages.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-slate-500 text-xs">
                                            Belum ada pesan masuk di unit ini.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </ChartCard>

                <ChartCard
                    title="Distribusi Kategori Pesan"
                    subtitle="Proporsi topik pertanyaan wali murid"
                    className="lg:col-span-4"
                >
                    <Chart options={donutOptions} series={donutSeries} type="donut" height={270} />
                </ChartCard>
            </div>

            <ChartCard
                title="Aktivitas Audit Terbaru"
                subtitle="Rekam jejak autentikasi dan perubahan data di unit aktif"
                actions={
                    <Link
                        href="/admin/audit-logs"
                        className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                    >
                        Buka Audit Trail
                    </Link>
                }
            >
                <ActivityTimeline items={timelineItems} />
            </ChartCard>
        </AdminLayout>
    );
}
