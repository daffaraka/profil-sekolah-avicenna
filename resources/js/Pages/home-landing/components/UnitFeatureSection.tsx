import { Link } from '@inertiajs/react';
import type { FeaturedVideo, SchoolUnit } from '@/types/school';

interface UnitFeatureSectionProps {
    vision: string;
    mission: string[];
    featuredVideo: FeaturedVideo | null;
    unit: SchoolUnit | null;
}

export default function UnitFeatureSection({
    vision,
    mission,
    featuredVideo,
    unit,
}: UnitFeatureSectionProps) {
    return (
        <section className="py-20">
            <div className="container mx-auto px-6 max-w-10xl space-y-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-5">
                        <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white">
                            Visi & Misi {unit?.name ?? 'Avicenna'}
                        </h2>
                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                            {vision}
                        </p>
                        {mission.length > 0 && (
                            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                                {mission.slice(0, 3).map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-3">
                                        <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0 mt-1.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <Link
                            href="/tentang"
                            className="inline-flex items-center px-4 py-2 rounded-lg text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-600 hover:text-white dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
                        >
                            Lihat Profil Lengkap
                        </Link>
                    </div>

                    <div className="aspect-video rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-2xl bg-slate-900">
                        {featuredVideo?.youtube_video_id ? (
                            <iframe
                                className="w-full h-full"
                                src={`https://www.youtube-nocookie.com/embed/${featuredVideo.youtube_video_id}`}
                                title={featuredVideo.title}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                                Video profil resmi unit
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
