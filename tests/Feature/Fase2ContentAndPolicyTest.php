<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\EducationLevel;
use App\Models\MediaAsset;
use App\Models\Post;
use App\Models\PpdbBrochure;
use App\Models\SchoolUnit;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class Fase2ContentAndPolicyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_admin_jenjang_can_only_edit_assigned_education_level(): void
    {
        $jagakarsa = SchoolUnit::where('code', 'jagakarsa')->firstOrFail();
        $sd = EducationLevel::withoutUnitScope()
            ->where('school_unit_id', $jagakarsa->id)
            ->where('code', 'sd')
            ->firstOrFail();
        $smp = EducationLevel::withoutUnitScope()
            ->where('school_unit_id', $jagakarsa->id)
            ->where('code', 'smp')
            ->firstOrFail();

        $adminSd = User::create([
            'name' => 'Admin SD Jagakarsa',
            'email' => 'admin.sd.jagakarsa@sekolah-avicenna.sch.id',
            'password' => Hash::make('Avicenna@2026!'),
            'default_unit_id' => $jagakarsa->id,
            'education_level_id' => $sd->id,
            'is_active' => true,
        ]);

        app(PermissionRegistrar::class)->setPermissionsTeamId($jagakarsa->id);
        $adminSd->syncRoles(['admin_jenjang']);

        $this->actingAs($adminSd)
            ->get("http://jagakarsa.sekolah-avicenna.sch.id/admin/jenjang/{$sd->id}/edit")
            ->assertOk();

        $this->actingAs($adminSd)
            ->get("http://jagakarsa.sekolah-avicenna.sch.id/admin/jenjang/{$smp->id}/edit")
            ->assertForbidden();
    }

    public function test_kabar_shows_unit_and_foundation_posts_and_supports_helpful_and_preview(): void
    {
        $cinereRes = $this->get('http://cinere.sekolah-avicenna.sch.id/kabar');
        $cinereRes->assertOk();
        $cinereRes->assertSee('Penerimaan Peserta Didik Baru Avicenna Leadership School');
        $cinereRes->assertSee('Leadership Day & Panen Karya Siswa Avicenna Cinere', false);
        $cinereRes->assertDontSee('Leadership Day & Panen Karya Siswa Avicenna Jagakarsa', false);

        $jagakarsa = SchoolUnit::where('code', 'jagakarsa')->firstOrFail();
        $cat = Category::firstOrFail();
        $draft = Post::withoutUnitScope()->create([
            'school_unit_id' => $jagakarsa->id,
            'category_id' => $cat->id,
            'title' => 'Draft Rahasia Jagakarsa',
            'slug' => 'draft-rahasia-jagakarsa',
            'content_html' => '<p>Konten draft</p>',
            'status' => 'draft',
            'preview_token' => 'token-preview-unik-123',
        ]);

        $this->get('http://jagakarsa.sekolah-avicenna.sch.id/kabar/draft-rahasia-jagakarsa')
            ->assertNotFound();

        $this->get('http://jagakarsa.sekolah-avicenna.sch.id/kabar/draft-rahasia-jagakarsa?preview=token-preview-unik-123')
            ->assertOk()
            ->assertSee('Draft Rahasia Jagakarsa');

        $published = Post::withoutUnitScope()
            ->where('slug', 'leadership-day-jagakarsa')
            ->firstOrFail();

        $this->post("http://jagakarsa.sekolah-avicenna.sch.id/kabar/{$published->id}/helpful")
            ->assertRedirect();
        $this->assertEquals(1, $published->fresh()->helpful_count);
    }

    public function test_media_upload_accepts_valid_image_and_rejects_invalid_file(): void
    {
        Storage::fake('public');
        $admin = User::where('email', 'admin.jagakarsa@sekolah-avicenna.sch.id')->firstOrFail();

        $validImage = UploadedFile::fake()->image('kegiatan.jpg', 800, 600);

        $res = $this->actingAs($admin)
            ->postJson('http://jagakarsa.sekolah-avicenna.sch.id/admin/media', [
                'file' => $validImage,
                'collection' => 'post',
                'alt_text' => 'Kegiatan belajar siswa',
            ]);

        $res->assertCreated();
        $this->assertDatabaseHas('media_assets', [
            'collection' => 'post',
            'alt_text' => 'Kegiatan belajar siswa',
        ]);

        $badFile = UploadedFile::fake()->create('exploit.php', 10, 'text/x-php');
        $this->actingAs($admin)
            ->postJson('http://jagakarsa.sekolah-avicenna.sch.id/admin/media', [
                'file' => $badFile,
                'collection' => 'post',
            ])
            ->assertStatus(422);
    }

    public function test_ppdb_brochure_supports_google_drive_and_internal_pdf_with_download_counter(): void
    {
        Storage::fake('public');
        $pamulang = SchoolUnit::where('code', 'pamulang')->firstOrFail();
        $tk = EducationLevel::withoutUnitScope()
            ->where('school_unit_id', $pamulang->id)
            ->where('code', 'tk')
            ->firstOrFail();

        $driveBrochure = PpdbBrochure::withoutUnitScope()
            ->where('school_unit_id', $pamulang->id)
            ->where('education_level_id', $tk->id)
            ->firstOrFail();

        $this->get("http://pamulang.sekolah-avicenna.sch.id/ppdb/brosur/{$driveBrochure->id}/download")
            ->assertRedirect('https://drive.google.com/');
        $this->assertEquals(1, $driveBrochure->fresh()->downloads_count);

        Storage::disk('public')->put('units/pamulang/brochure/brosur-tk.pdf', '%PDF-1.4 dummy content');
        $pdfMedia = MediaAsset::withoutUnitScope()->create([
            'school_unit_id' => $pamulang->id,
            'collection' => 'brochure',
            'file_name' => 'brosur-tk.pdf',
            'file_path' => 'units/pamulang/brochure/brosur-tk.pdf',
            'url' => '/storage/units/pamulang/brochure/brosur-tk.pdf',
            'mime_type' => 'application/pdf',
            'file_size' => 24,
        ]);

        $internalBrochure = PpdbBrochure::withoutUnitScope()->create([
            'school_unit_id' => $pamulang->id,
            'education_level_id' => $tk->id,
            'academic_year' => '2026-2027',
            'title' => 'Brosur PDF Internal TK',
            'brochure_media_id' => $pdfMedia->id,
            'is_active' => true,
        ]);

        $downloadRes = $this->get("http://pamulang.sekolah-avicenna.sch.id/ppdb/brosur/{$internalBrochure->id}/download");
        $downloadRes->assertOk();
        $this->assertEquals(1, $internalBrochure->fresh()->downloads_count);
    }
}
