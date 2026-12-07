<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use App\Services\AuditLogService;
use App\Services\HtmlSanitizerService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UnitSettingsController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
        private readonly AuditLogService $auditLog,
        private readonly HtmlSanitizerService $sanitizer,
    ) {}

    public function edit(): Response
    {
        $unit = $this->unitContext->getUnit();
        $settings = SiteSetting::getMapForUnit($unit?->id);
        $mission = json_decode((string) ($settings['mission'] ?? '[]'), true);
        $heroStats = json_decode((string) ($settings['hero_stats'] ?? '[]'), true);

        return Inertia::render('unit-profile/UnitSettingsPage', [
            'unitForm' => [
                'name' => $unit?->name ?? '',
                'tagline' => $unit?->tagline ?? '',
                'address' => $unit?->address ?? '',
                'phone' => $unit?->phone ?? '',
                'whatsapp_number' => $unit?->whatsapp_number ?? '',
                'email' => $unit?->email ?? '',
                'ppdb_portal_url' => $unit?->ppdb_portal_url ?? '',
                'accent_color' => $unit?->accent_color ?? '#2563eb',
            ],
            'settingsForm' => [
                'vision' => $settings['vision'] ?? '',
                'mission' => is_array($mission) ? $mission : [],
                'hero_stats' => is_array($heroStats) ? $heroStats : [],
                'instagram_url' => $settings['instagram_url'] ?? '',
                'youtube_url' => $settings['youtube_url'] ?? '',
                'ai_assistant_enabled' => ($settings['ai_assistant_enabled'] ?? '1') === '1',
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $unit = $this->unitContext->getUnit();
        abort_if($unit === null, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'phone' => ['nullable', 'string', 'max:60'],
            'whatsapp_number' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:160'],
            'ppdb_portal_url' => ['nullable', 'url', 'max:255'],
            'accent_color' => ['required', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'vision' => ['nullable', 'string', 'max:1500'],
            'mission' => ['array'],
            'mission.*' => ['string', 'max:400'],
            'hero_stats' => ['array', 'max:4'],
            'hero_stats.*.label' => ['required', 'string', 'max:80'],
            'hero_stats.*.value' => ['required', 'string', 'max:40'],
            'instagram_url' => ['nullable', 'url', 'max:255'],
            'youtube_url' => ['nullable', 'url', 'max:255'],
            'ai_assistant_enabled' => ['boolean'],
        ]);

        $oldUnit = $unit->only(['name', 'tagline', 'phone', 'whatsapp_number', 'email', 'ppdb_portal_url', 'accent_color']);

        $unit->update([
            'name' => strip_tags($validated['name']),
            'tagline' => $validated['tagline'] ? strip_tags($validated['tagline']) : null,
            'address' => $validated['address'] ? strip_tags($validated['address']) : null,
            'phone' => $validated['phone'] ? strip_tags($validated['phone']) : null,
            'whatsapp_number' => $validated['whatsapp_number'] ? preg_replace('/[^0-9]/', '', $validated['whatsapp_number']) : null,
            'email' => $validated['email'],
            'ppdb_portal_url' => $validated['ppdb_portal_url'],
            'accent_color' => $validated['accent_color'],
        ]);

        $settingsPairs = [
            ['vision_mission', 'vision', $this->sanitizer->stripToPlainText($validated['vision'] ?? ''), 'text'],
            ['vision_mission', 'mission', json_encode(array_values(array_map('strip_tags', $validated['mission'] ?? [])), JSON_UNESCAPED_UNICODE), 'json'],
            ['general', 'hero_stats', json_encode($validated['hero_stats'] ?? [], JSON_UNESCAPED_UNICODE), 'json'],
            ['social', 'instagram_url', $validated['instagram_url'] ?? '', 'url'],
            ['social', 'youtube_url', $validated['youtube_url'] ?? '', 'url'],
            ['general', 'ai_assistant_enabled', ($validated['ai_assistant_enabled'] ?? true) ? '1' : '0', 'text'],
        ];

        foreach ($settingsPairs as [$group, $key, $value, $type]) {
            SiteSetting::withoutUnitScope()->updateOrCreate(
                ['school_unit_id' => $unit->id, 'key' => $key],
                [
                    'group' => $group,
                    'value' => $value,
                    'type' => $type,
                    'updated_by' => $request->user()?->id,
                ]
            );
        }

        $this->auditLog->record(
            action: 'updated',
            module: 'settings',
            description: 'Memperbarui profil dan pengaturan unit ' . $unit->name,
            subject: $unit,
            subjectLabel: $unit->name,
            oldValues: $oldUnit,
            newValues: $unit->only(['name', 'tagline', 'phone', 'whatsapp_number', 'email', 'ppdb_portal_url', 'accent_color']),
            request: $request,
        );

        return back()->with('success', 'Pengaturan unit ' . $unit->name . ' berhasil disimpan.');
    }
}
