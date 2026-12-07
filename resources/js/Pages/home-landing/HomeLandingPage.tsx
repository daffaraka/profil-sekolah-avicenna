import { Head, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import type { FacilityItem, FeaturedVideo, HeroSlide, SharedInertiaProps } from '@/types/school';
import HeroWelcomeSection from './components/HeroWelcomeSection';
import PortalHighlightSection from './components/PortalHighlightSection';
import UnitBranchSection, { type BranchItem } from './components/UnitBranchSection';
import UnitFeatureSection from './components/UnitFeatureSection';
import PpdbCtaSection from './components/PpdbCtaSection';

interface HomeLandingProps {
    heroSlides: HeroSlide[];
    facilities: FacilityItem[];
    featuredVideo: FeaturedVideo | null;
    branches: BranchItem[];
    vision: string;
    mission: string[];
    heroStats: Array<{ label: string; value: string }>;
}

export default function HomeLandingPage({
    heroSlides,
    facilities,
    featuredVideo,
    branches,
    vision,
    mission,
    heroStats,
}: HomeLandingProps) {
    const { props } = usePage<SharedInertiaProps>();
    const activeUnit = props.activeUnit;

    return (
        <PublicLayout>
            <Head title={`${activeUnit?.name ?? 'Avicenna'} - Avicenna Leadership School`} />

            <HeroWelcomeSection
                slide={heroSlides[0] ?? null}
                unit={activeUnit}
                heroStats={heroStats}
            />

            <PortalHighlightSection
                levels={props.activeLevels}
                facilities={facilities}
            />

            <UnitFeatureSection
                vision={vision}
                mission={mission}
                featuredVideo={featuredVideo}
                unit={activeUnit}
            />

            <UnitBranchSection
                branches={branches}
                activeUnitId={activeUnit?.id ?? null}
            />

            <PpdbCtaSection
                unit={activeUnit}
                academicYear={props.siteSettings.academic_year}
            />
        </PublicLayout>
    );
}
