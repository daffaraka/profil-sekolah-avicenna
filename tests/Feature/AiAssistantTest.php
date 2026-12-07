<?php

namespace Tests\Feature;

use App\Ai\Agents\InboxTriageAgent;
use App\Ai\Agents\MediaAltTextAgent;
use App\Ai\Agents\SchoolContentAssistantAgent;
use App\Ai\Agents\SeoMetadataAgent;
use App\Models\ContactMessage;
use App\Models\MediaAsset;
use App\Models\SchoolUnit;
use App\Models\SiteSetting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AiAssistantTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_ai_writing_assistant_sanitizes_generated_html(): void
    {
        $admin = User::where('email', 'admin.jagakarsa@sekolah-avicenna.sch.id')->firstOrFail();

        SchoolContentAssistantAgent::fake([
            '<p>Kegiatan Leadership Day berjalan sukses.</p><script>alert("evil")</script>',
        ]);

        $response = $this->actingAs($admin)
            ->postJson('http://jagakarsa.sekolah-avicenna.sch.id/admin/ai/generate-draft', [
                'topic' => 'Leadership Day siswa SD Jagakarsa',
            ]);

        $response->assertOk();
        $html = (string) $response->json('html');
        $this->assertStringContainsString('Leadership Day berjalan sukses', $html);
        $this->assertStringNotContainsString('<script>', $html);
    }

    public function test_ai_seo_alt_text_and_inbox_triage_return_structured_outputs(): void
    {
        $admin = User::where('email', 'admin.cinere@sekolah-avicenna.sch.id')->firstOrFail();
        $cinere = SchoolUnit::where('code', 'cinere')->firstOrFail();

        SeoMetadataAgent::fake([
            [
                'excerpt' => 'Ringkasan prestasi olimpiade sains Cinere.',
                'meta_title' => 'Prestasi Olimpiade Sains Cinere',
                'meta_description' => 'Siswa SMP Avicenna Cinere meraih medali emas olimpiade sains.',
                'focus_keyword' => 'Olimpiade Sains Avicenna Cinere',
            ],
        ]);

        $this->actingAs($admin)
            ->postJson('http://cinere.sekolah-avicenna.sch.id/admin/ai/generate-seo', [
                'title' => 'Juara Olimpiade Sains',
                'content_html' => '<p>Siswa meraih juara 1.</p>',
            ])
            ->assertOk()
            ->assertJsonPath('focus_keyword', 'Olimpiade Sains Avicenna Cinere');

        $media = MediaAsset::withoutUnitScope()->create([
            'school_unit_id' => $cinere->id,
            'collection' => 'post',
            'file_name' => 'lomba.webp',
            'file_path' => 'units/cinere/post/lomba.webp',
            'url' => '/storage/units/cinere/post/lomba.webp',
            'mime_type' => 'image/webp',
            'file_size' => 1024,
        ]);

        MediaAltTextAgent::fake([
            ['alt_text' => 'Siswa SMP Avicenna Cinere memegang piala olimpiade sains'],
        ]);

        $this->actingAs($admin)
            ->postJson("http://cinere.sekolah-avicenna.sch.id/admin/ai/media/{$media->id}/alt-text", [])
            ->assertOk()
            ->assertJsonPath('alt_text', 'Siswa SMP Avicenna Cinere memegang piala olimpiade sains');

        $this->assertEquals(
            'Siswa SMP Avicenna Cinere memegang piala olimpiade sains',
            $media->fresh()->alt_text
        );

        $msg = ContactMessage::withoutUnitScope()->where('school_unit_id', $cinere->id)->firstOrFail();
        InboxTriageAgent::fake([
            [
                'suggested_inquiry_type' => 'ppdb',
                'summary' => 'Orang tua menanyakan jadwal observasi PPDB.',
                'suggested_reply' => 'Terima kasih telah menghubungi Avicenna Cinere.',
            ],
        ]);

        $this->actingAs($admin)
            ->postJson("http://cinere.sekolah-avicenna.sch.id/admin/ai/messages/{$msg->id}/triage", [])
            ->assertOk()
            ->assertJsonPath('suggested_inquiry_type', 'ppdb');
    }

    public function test_ai_endpoints_return_403_when_disabled_in_unit_settings(): void
    {
        $admin = User::where('email', 'admin.pamulang@sekolah-avicenna.sch.id')->firstOrFail();
        $pamulang = SchoolUnit::where('code', 'pamulang')->firstOrFail();

        SiteSetting::withoutUnitScope()->updateOrCreate(
            ['school_unit_id' => $pamulang->id, 'key' => 'ai_assistant_enabled'],
            ['group' => 'general', 'value' => '0', 'type' => 'text']
        );

        $this->actingAs($admin)
            ->postJson('http://pamulang.sekolah-avicenna.sch.id/admin/ai/generate-draft', [
                'topic' => 'Test disabled AI',
            ])
            ->assertForbidden();
    }
}
