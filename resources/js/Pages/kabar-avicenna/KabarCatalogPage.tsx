import { Head, Link, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { cn } from '@/lib/cn';
import type { PostItem, SharedInertiaProps } from '@/types/school';

interface KabarCatalogProps {
    posts: PostItem[];
    filters: {
        type: string;
        level: string;
        search: string;
    };
}

export default function KabarCatalogPage({ posts, filters }: KabarCatalogProps) {
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;

    const applyFilter = (patch: Partial<typeof filters>) => {
        router.get('/kabar', { ...filters, ...patch }, { preserveState: true });
    };

    const typeTabs = [
        { value: 'all', label: 'Semua' },
        { value: 'news', label: 'Berita' },
        { value: 'achievement', label: 'Prestasi' },
        { value: 'bulletin', label: 'Buletin' },
    ];

    return (
        <PublicLayout>
            <Head title={`Kabar Avicenna - ${activeUnit?.name ?? 'Avicenna'}`} />

            <section className="py-16 lg:py-24">
                <div className="container mx-auto px-6 max-w-6xl space-y-10">
                    <div className="max-w-3xl">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-bold mb-4">
                            Berita, Prestasi, & Buletin
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">
                            Kabar {activeUnit?.name}
                        </h1>
                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 mt-3">
                            Informasi resmi kegiatan sekolah, pencapaian siswa, dan edisi buletin unit maupun yayasan.
                        </p>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex flex-wrap gap-2">
                            {typeTabs.map((tab) => (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => applyFilter({ type: tab.value })}
                                    className={cn(
                                        'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors',
                                        filters.type === tab.value
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-900 hover:text-white'
                                    )}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-2">
                            <select
                                value={filters.level}
                                onChange={(e) => applyFilter({ level: e.target.value })}
                                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm px-3 py-2"
                            >
                                <option value="all">Semua Jenjang</option>
                                {props.activeLevels.map((lvl) => (
                                    <option key={lvl.id} value={lvl.code}>
                                        {lvl.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {posts.length === 0 ? (
                        <div className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-12 text-center text-slate-500">
                            Belum ada artikel yang cocok dengan filter ini.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {posts.map((post) => (
                                <Link
                                    key={post.id}
                                    href={`/kabar/${post.slug}`}
                                    className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-soft hover:-translate-y-1 transition-all flex flex-col group"
                                >
                                    {post.featured_media?.url ? (
                                        <img
                                            src={post.featured_media.url}
                                            alt={post.featured_image_alt ?? post.title}
                                            className="h-48 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-40 bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center text-white">
                                            <i className="ph-duotone ph-newspaper text-5xl opacity-80" />
                                        </div>
                                    )}
                                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                                <span>{post.category?.name ?? 'Kabar'}</span>
                                                {post.school_unit_id === null && (
                                                    <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200">
                                                        Yayasan
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 transition-colors">
                                                {post.title}
                                            </h2>
                                            {post.excerpt && (
                                                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-3">
                                                    {post.excerpt}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-xs text-slate-400 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                                            <span>
                                                {post.published_at
                                                    ? new Date(post.published_at).toLocaleDateString('id-ID')
                                                    : ''}
                                            </span>
                                            <span>{post.reading_time} mnt baca</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
