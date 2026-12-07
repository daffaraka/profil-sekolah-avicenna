<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\Facility;
use App\Models\SchoolUnit;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MultiUnitIsolationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_root_domain_stands_alone_and_is_not_served_by_unit_app(): void
    {
        $response = $this->get('http://sekolah-avicenna.sch.id/');
        $response->assertNotFound();

        $wwwResponse = $this->get('http://www.sekolah-avicenna.sch.id/');
        $wwwResponse->assertNotFound();
    }

    public function test_subdomains_resolve_correct_unit_and_active_education_levels(): void
    {
        $jagakarsaRes = $this->get('http://jagakarsa.sekolah-avicenna.sch.id/');
        $jagakarsaRes->assertOk();
        $jagakarsaRes->assertSee('Avicenna Jagakarsa');
        $jagakarsaRes->assertSee('TK');
        $jagakarsaRes->assertSee('SMA');

        $pamulangRes = $this->get('http://pamulang.sekolah-avicenna.sch.id/');
        $pamulangRes->assertOk();
        $pamulangRes->assertSee('Avicenna Pamulang');
        $pamulangRes->assertSee('KB');
        $pamulangRes->assertSee('TK');
    }

    public function test_facilities_and_contact_messages_are_strictly_isolated_per_unit(): void
    {
        $jagakarsa = SchoolUnit::where('code', 'jagakarsa')->firstOrFail();
        $cinere = SchoolUnit::where('code', 'cinere')->firstOrFail();

        Facility::withoutUnitScope()->create([
            'school_unit_id' => $jagakarsa->id,
            'name' => 'Observatorium Jagakarsa Eksklusif',
            'slug' => 'observatorium-jagakarsa-eksklusif',
            'category' => 'Sains',
            'is_active' => true,
        ]);

        ContactMessage::withoutUnitScope()->create([
            'school_unit_id' => $cinere->id,
            'name' => 'Wali Murid Cinere',
            'email' => 'wali.cinere@example.com',
            'subject' => 'Pesan Khusus Cinere',
            'inquiry_type' => 'ppdb',
            'message' => 'Isi pesan khusus unit Cinere.',
            'status' => 'unread',
        ]);

        $cinereFacilities = $this->get('http://cinere.sekolah-avicenna.sch.id/fasilitas');
        $cinereFacilities->assertOk();
        $cinereFacilities->assertDontSee('Observatorium Jagakarsa Eksklusif');

        $jagakarsaFacilities = $this->get('http://jagakarsa.sekolah-avicenna.sch.id/fasilitas');
        $jagakarsaFacilities->assertOk();
        $jagakarsaFacilities->assertSee('Observatorium Jagakarsa Eksklusif');

        $cinereAdmin = User::where('email', 'admin.cinere@sekolah-avicenna.sch.id')->firstOrFail();
        $jagakarsaFacility = Facility::withoutUnitScope()->where('slug', 'observatorium-jagakarsa-eksklusif')->firstOrFail();

        $this->actingAs($cinereAdmin)
            ->delete("http://cinere.sekolah-avicenna.sch.id/admin/facilities/{$jagakarsaFacility->id}")
            ->assertNotFound();
    }
}
