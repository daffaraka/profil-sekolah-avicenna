<?php

namespace App\Http\Middleware;

use App\Models\EducationLevel;
use App\Models\SchoolUnit;
use App\Models\SiteSetting;
use App\Models\User;
use App\Support\SchoolUnitContext;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $activeUnit = app(SchoolUnitContext::class)->getUnit();
        $subdomainUnit = $request->attributes->get('subdomain_unit', $activeUnit);
        $user = $request->user();

        $activeLevels = $activeUnit instanceof SchoolUnit
            ? EducationLevel::withoutUnitScope()
                ->where('school_unit_id', $activeUnit->id)
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->get(['id', 'code', 'name', 'slug', 'tagline', 'sort_order'])
            : collect();

        $settings = SiteSetting::getMapForUnit($activeUnit?->id);

        return [
            ...parent::share($request),
            'activeUnit' => $activeUnit ? [
                'id' => $activeUnit->id,
                'code' => $activeUnit->code,
                'name' => $activeUnit->name,
                'subdomain' => $activeUnit->subdomain,
                'domain_full' => $activeUnit->domain_full,
                'tagline' => $activeUnit->tagline,
                'address' => $activeUnit->address,
                'phone' => $activeUnit->phone,
                'whatsapp_number' => $activeUnit->whatsapp_number,
                'email' => $activeUnit->email,
                'ppdb_portal_url' => $activeUnit->ppdb_portal_url,
                'accent_color' => $activeUnit->accent_color,
            ] : null,
            'subdomainUnit' => $subdomainUnit instanceof SchoolUnit ? [
                'id' => $subdomainUnit->id,
                'code' => $subdomainUnit->code,
                'name' => $subdomainUnit->name,
                'subdomain' => $subdomainUnit->subdomain,
            ] : null,
            'activeLevels' => $activeLevels,
            'availableUnits' => ($user instanceof User && $user->isSuperAdmin())
                ? SchoolUnit::query()->where('is_active', true)->orderBy('id')->get(['id', 'code', 'name', 'subdomain'])
                : [],
            'siteSettings' => [
                'foundation_name' => $settings['foundation_name'] ?? 'Yayasan Pendidikan Avicenna Prestasi',
                'copyright_start_year' => $settings['copyright_start_year'] ?? '2019',
                'academic_year' => $settings['academic_year'] ?? '2026-2027',
                'instagram_url' => $settings['instagram_url'] ?? '#',
                'youtube_url' => $settings['youtube_url'] ?? '#',
            ],
            'auth' => [
                'user' => $user instanceof User ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'job_title' => $user->job_title,
                    'avatar_url' => $user->avatar_url,
                    'default_unit_id' => $user->default_unit_id,
                    'education_level_id' => $user->education_level_id,
                    'is_super_admin' => $user->isSuperAdmin(),
                    'roles' => $user->getRoleNames()->values()->all(),
                    'permissions' => $user->getAllPermissions()->pluck('name')->values()->all(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
            'turnstileSiteKey' => config('avicenna.turnstile_enabled') ? config('services.turnstile.key') : null,
        ];
    }
}
