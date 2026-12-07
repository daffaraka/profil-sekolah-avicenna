<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\EducationLevel;
use App\Models\Facility;
use App\Models\FeaturedVideo;
use App\Models\HeroSlide;
use App\Models\SchoolUnit;
use App\Models\SiteSetting;
use App\Services\AuditLogService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PublicSiteController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
        private readonly AuditLogService $auditLog,
    ) {}

    public function home(): Response
    {
        $unit = $this->unitContext->getUnit();
        $settings = SiteSetting::getMapForUnit($unit?->id);

        $heroSlides = HeroSlide::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $facilities = Facility::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->limit(6)
            ->get(['id', 'name', 'slug', 'category', 'short_description', 'cover_image_url']);

        $featuredVideo = FeaturedVideo::query()
            ->where('is_active', true)
            ->where('placement', 'home_featured')
            ->orderBy('sort_order')
            ->first(['id', 'title', 'youtube_video_id']);

        $branches = SchoolUnit::query()
            ->with(['activeEducationLevels:id,school_unit_id,code,name,slug'])
            ->where('is_active', true)
            ->orderBy('id')
            ->get(['id', 'code', 'name', 'subdomain', 'domain_full', 'address', 'phone', 'email']);

        $mission = json_decode((string) ($settings['mission'] ?? '[]'), true);
        $heroStats = json_decode((string) ($settings['hero_stats'] ?? '[]'), true);

        return Inertia::render('home-landing/HomeLandingPage', [
            'heroSlides' => $heroSlides,
            'facilities' => $facilities,
            'featuredVideo' => $featuredVideo,
            'branches' => $branches,
            'vision' => $settings['vision'] ?? '',
            'mission' => is_array($mission) ? $mission : [],
            'heroStats' => is_array($heroStats) ? $heroStats : [],
            'seo' => [
                'title' => $unit?->name . ' - Avicenna Leadership School',
                'description' => $unit?->tagline ?? 'Sekolah Swasta Unggulan Berkarakter Kepemimpinan.',
                'canonical' => url('/'),
                'json_ld' => $unit ? [
                    '@context' => 'https://schema.org',
                    '@type' => 'EducationalOrganization',
                    'name' => $unit->name,
                    'url' => url('/'),
                    'email' => $unit->email,
                    'telephone' => $unit->phone,
                    'address' => [
                        '@type' => 'PostalAddress',
                        'streetAddress' => $unit->address,
                        'addressCountry' => 'ID',
                    ],
                ] : null,
            ],
        ]);
    }

    public function about(): Response
    {
        $unit = $this->unitContext->getUnit();
        $settings = SiteSetting::getMapForUnit($unit?->id);
        $mission = json_decode((string) ($settings['mission'] ?? '[]'), true);

        $facilities = Facility::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get(['id', 'name', 'slug', 'category', 'short_description', 'description_html', 'cover_image_url']);

        return Inertia::render('unit-profile/UnitAboutPage', [
            'vision' => $settings['vision'] ?? '',
            'mission' => is_array($mission) ? $mission : [],
            'facilities' => $facilities,
            'seo' => [
                'title' => 'Profil & Fasilitas - ' . ($unit?->name ?? 'Avicenna'),
                'description' => 'Profil visi, misi, dan fasilitas unggulan di ' . ($unit?->name ?? 'Sekolah Avicenna'),
                'canonical' => route('public.about'),
            ],
        ]);
    }

    public function facilities(): Response
    {
        $unit = $this->unitContext->getUnit();
        $facilities = Facility::query()
            ->with('images')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('unit-profile/FacilityCatalogPage', [
            'facilities' => $facilities,
            'seo' => [
                'title' => 'Fasilitas Sekolah - ' . ($unit?->name ?? 'Avicenna'),
                'description' => 'Daftar fasilitas pembelajaran, laboratorium, perpustakaan, dan sarana pendukung di ' . ($unit?->name ?? 'Sekolah Avicenna'),
                'canonical' => route('public.facilities'),
            ],
        ]);
    }

    public function contact(): Response
    {
        $unit = $this->unitContext->getUnit();

        return Inertia::render('contact-inbox/ContactPublicPage', [
            'seo' => [
                'title' => 'Hubungi Kami - ' . ($unit?->name ?? 'Avicenna'),
                'description' => 'Formulir kontak resmi, informasi PPDB, alamat, dan WhatsApp layanan ' . ($unit?->name ?? 'Sekolah Avicenna'),
                'canonical' => route('public.contact'),
            ],
        ]);
    }

    public function storeContact(Request $request): RedirectResponse
    {
        $unit = $this->unitContext->getUnit();

        $rules = [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'education_level_id' => [
                'nullable',
                'integer',
                Rule::exists('education_levels', 'id')->where(fn ($q) => $q->where('school_unit_id', $unit?->id)),
            ],
            'inquiry_type' => ['required', Rule::in(['ppdb', 'akademik', 'kunjungan', 'karir', 'lainnya'])],
            'subject' => ['required', 'string', 'max:200'],
            'message' => ['required', 'string', 'min:10', 'max:3000'],
        ];

        if (config('avicenna.turnstile_enabled')) {
            $rules['cf_turnstile_response'] = ['required', Rule::turnstile()];
        }

        $validated = $request->validate($rules);

        $level = ! empty($validated['education_level_id'])
            ? EducationLevel::find($validated['education_level_id'])
            : null;

        $contact = ContactMessage::create([
            'school_unit_id' => $unit?->id,
            'education_level_id' => $level?->id,
            'name' => strip_tags($validated['name']),
            'email' => $validated['email'],
            'phone' => $validated['phone'] ? strip_tags($validated['phone']) : null,
            'subject' => strip_tags($validated['subject']),
            'inquiry_type' => $validated['inquiry_type'],
            'message' => strip_tags($validated['message']),
            'source_page' => $request->headers->get('referer') ? mb_substr((string) $request->headers->get('referer'), 0, 255) : '/kontak',
            'status' => 'unread',
            'ip_hash' => hash('sha256', (string) $request->ip() . '|' . config('app.key')),
        ]);

        $this->auditLog->record(
            action: 'created',
            module: 'messages',
            description: 'Pesan kontak publik baru dari ' . $contact->name . ' (' . $contact->inquiry_type . ').',
            subject: $contact,
            subjectLabel: $contact->subject,
            schoolUnitId: $unit?->id,
            request: $request,
        );

        return back()->with('success', 'Pesan Anda telah terkirim ke tim ' . ($unit?->name ?? 'Avicenna') . '. Kami akan segera merespons.');
    }
}
