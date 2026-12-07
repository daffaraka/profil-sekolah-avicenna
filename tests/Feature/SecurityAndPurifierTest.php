<?php

namespace Tests\Feature;

use App\Models\Facility;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityAndPurifierTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_facility_description_html_is_sanitized_against_xss(): void
    {
        $admin = User::where('email', 'admin.jagakarsa@sekolah-avicenna.sch.id')->firstOrFail();

        $this->actingAs($admin)
            ->post('http://jagakarsa.sekolah-avicenna.sch.id/admin/facilities', [
                'name' => 'Lab Kimia Uji',
                'category' => 'Sains',
                'short_description' => 'Lab aman',
                'description_html' => '<p>Aman</p><script>alert("xss")</script><img src="x" onerror="alert(1)">',
                'sort_order' => 5,
                'is_active' => true,
            ])
            ->assertRedirect();

        $facility = Facility::withoutUnitScope()->where('name', 'Lab Kimia Uji')->firstOrFail();
        $this->assertStringNotContainsString('<script>', (string) $facility->description_html);
        $this->assertStringNotContainsString('onerror', (string) $facility->description_html);
        $this->assertStringContainsString('<p>Aman</p>', (string) $facility->description_html);
    }

    public function test_public_contact_form_stores_message_and_respects_rate_limit(): void
    {
        $response = $this->post('http://pamulang.sekolah-avicenna.sch.id/kontak', [
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'phone' => '08123456789',
            'inquiry_type' => 'ppdb',
            'subject' => 'Tanya Pendaftaran TK Pamulang',
            'message' => 'Apakah pendaftaran TK Pamulang gelombang 1 masih dibuka?',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('contact_messages', [
            'email' => 'budi@example.com',
            'subject' => 'Tanya Pendaftaran TK Pamulang',
        ]);

        // Kirim 10 request tambahan agar kena throttle:10,1
        for ($i = 0; $i < 10; $i++) {
            $last = $this->post('http://pamulang.sekolah-avicenna.sch.id/kontak', [
                'name' => 'Spammer ' . $i,
                'email' => "spam{$i}@example.com",
                'inquiry_type' => 'lainnya',
                'subject' => 'Test throttle',
                'message' => 'Pesan pengujian rate limiter kontak publik.',
            ]);
        }

        $last->assertStatus(429);
    }
}
