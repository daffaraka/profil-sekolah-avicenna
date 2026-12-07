export interface SchoolUnit {
    id: number;
    code: string;
    name: string;
    subdomain: string;
    domain_full: string;
    tagline: string | null;
    address: string | null;
    phone: string | null;
    whatsapp_number: string | null;
    email: string | null;
    ppdb_portal_url: string | null;
    accent_color: string;
}

export interface MediaAsset {
    id: number;
    school_unit_id: number | null;
    collection: 'post' | 'facility' | 'gallery' | 'brochure' | 'bulletin' | 'banner' | 'profile';
    file_name: string;
    file_path: string;
    url: string;
    alt_text: string | null;
    mime_type: string;
    file_size: number;
    width: number | null;
    height: number | null;
    uploader?: { id: number; name: string } | null;
    created_at?: string;
}

export interface EducationLevelSummary {
    id: number;
    code: string;
    name: string;
    slug: string;
    tagline: string | null;
    sort_order: number;
}

export interface EducationLevelSectionItem {
    id?: number;
    section_key: string;
    title: string;
    content_html: string | null;
    sort_order: number;
    is_active: boolean;
}

export interface EducationLevelDetail extends EducationLevelSummary {
    school_unit_id: number;
    principal_name: string | null;
    principal_photo_id: number | null;
    principal_photo?: Pick<MediaAsset, 'id' | 'url' | 'alt_text'> | null;
    principal_greeting_html: string | null;
    foundations_json: Array<{ title: string; description: string }> | null;
    banner_media_id: number | null;
    banner_media?: Pick<MediaAsset, 'id' | 'url' | 'alt_text'> | null;
    meta_title: string | null;
    meta_description: string | null;
    is_active?: boolean;
    sections_count?: number;
    sections?: EducationLevelSectionItem[];
}

export interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    type: 'news' | 'achievement' | 'bulletin';
}

export interface PostItem {
    id: number;
    school_unit_id: number | null;
    category_id: number | null;
    education_level_id: number | null;
    title: string;
    slug: string;
    excerpt: string | null;
    content_html: string;
    featured_media_id: number | null;
    featured_image_alt: string | null;
    attachment_media_id: number | null;
    external_url: string | null;
    meta_title: string | null;
    meta_description: string | null;
    focus_keyword: string | null;
    reading_time: number;
    seo_score: number;
    status: 'draft' | 'scheduled' | 'published';
    is_featured: boolean;
    is_global?: boolean;
    views_count: number;
    shares_count: number;
    helpful_count: number;
    preview_token: string | null;
    published_at: string | null;
    category?: CategoryItem | null;
    education_level?: EducationLevelSummary | null;
    featured_media?: Pick<MediaAsset, 'id' | 'url' | 'alt_text'> | null;
    attachment_media?: Pick<MediaAsset, 'id' | 'url' | 'file_name' | 'file_size'> | null;
    author?: { id: number; name: string; job_title?: string | null } | null;
    tags?: Array<{ id: number; name: string; slug: string }>;
    tag_names?: string[];
}

export interface GalleryAlbumItem {
    id: number;
    school_unit_id: number;
    education_level_id: number | null;
    title: string;
    slug: string;
    description: string | null;
    cover_media_id: number | null;
    event_date: string | null;
    is_published: boolean;
    education_level?: EducationLevelSummary | null;
    cover_media?: Pick<MediaAsset, 'id' | 'url' | 'alt_text'> | null;
    items?: Array<{
        id: number;
        media_asset_id: number;
        caption: string | null;
        media?: Pick<MediaAsset, 'id' | 'url' | 'alt_text' | 'width' | 'height'> | null;
    }>;
}

export interface PpdbBrochureItem {
    id: number;
    school_unit_id: number;
    education_level_id: number;
    academic_year: string;
    title: string;
    brochure_media_id: number | null;
    external_url: string | null;
    registration_url: string | null;
    downloads_count: number;
    is_active: boolean;
    education_level?: EducationLevelSummary | null;
    brochure_media?: Pick<MediaAsset, 'id' | 'file_name' | 'url' | 'file_size'> | null;
}

export interface HeroSlide {
    id: number;
    school_unit_id: number;
    badge_text: string | null;
    title: string;
    highlight_text: string | null;
    subtitle: string | null;
    image_url: string | null;
    cta_label: string | null;
    cta_url: string | null;
    secondary_cta_label: string | null;
    secondary_cta_url: string | null;
    sort_order: number;
    is_active: boolean;
}

export interface FeaturedVideo {
    id: number;
    title: string;
    youtube_video_id: string;
}

export interface FacilityItem {
    id: number;
    name: string;
    slug: string;
    category: string;
    short_description: string | null;
    description_html?: string | null;
    cover_image_url: string | null;
    sort_order?: number;
    is_active?: boolean;
}

export type InquiryType = 'ppdb' | 'akademik' | 'kunjungan' | 'karir' | 'lainnya';
export type MessageStatus = 'unread' | 'read' | 'replied' | 'archived';

export interface ContactMessageItem {
    id: number;
    school_unit_id: number;
    education_level_id: number | null;
    education_level?: { id: number; code: string; name: string } | null;
    handler?: { id: number; name: string } | null;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    inquiry_type: InquiryType;
    message: string;
    source_page: string | null;
    status: MessageStatus;
    admin_notes: string | null;
    created_at: string;
}

export interface AuditLogItem {
    id: number;
    school_unit_id: number | null;
    school_unit?: { id: number; code: string; name: string } | null;
    actor_name: string | null;
    actor_role: string | null;
    action: string;
    module: string;
    subject_label: string | null;
    description: string;
    old_values: Record<string, unknown> | null;
    new_values: Record<string, unknown> | null;
    ip_address: string | null;
    created_at: string;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    job_title: string | null;
    avatar_url: string | null;
    default_unit_id: number | null;
    education_level_id: number | null;
    is_super_admin: boolean;
    roles: string[];
    permissions: string[];
}

export interface SharedInertiaProps {
    [key: string]: unknown;
    activeUnit: SchoolUnit | null;
    subdomainUnit: Pick<SchoolUnit, 'id' | 'code' | 'name' | 'subdomain'> | null;
    activeLevels: EducationLevelSummary[];
    availableUnits: Array<Pick<SchoolUnit, 'id' | 'code' | 'name' | 'subdomain'>>;
    siteSettings: {
        foundation_name: string;
        copyright_start_year: string;
        academic_year: string;
        instagram_url: string;
        youtube_url: string;
    };
    auth: {
        user: AuthUser | null;
    };
    flash: {
        success?: string | null;
        error?: string | null;
        warning?: string | null;
    };
    turnstileSiteKey: string | null;
}
