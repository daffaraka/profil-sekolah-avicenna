<?php

namespace Database\Seeders;

use App\Models\ContactMessage;
use App\Models\Facility;
use App\Models\FeaturedVideo;
use App\Models\HeroSlide;
use App\Models\SchoolUnit;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\PermissionRegistrar;

class InitialContentSeeder extends Seeder
{
    public function run(): void
    {
        $jagakarsa = SchoolUnit::where('code', 'jagakarsa')->firstOrFail();
        $cinere = SchoolUnit::where('code', 'cinere')->firstOrFail();
        $pamulang = SchoolUnit::where('code', 'pamulang')->firstOrFail();

        // 1. Super Admin Yayasan (team_id = 0 untuk lintas unit)
        $superAdmin = User::updateOrCreate(
            ['email' => 'superadmin@sekolah-avicenna.sch.id'],
            [
                'name' => 'Administrator Yayasan Avicenna',
                'password' => Hash::make('Avicenna@2026!'),
                'job_title' => 'Super Admin Yayasan',
                'default_unit_id' => $jagakarsa->id,
                'is_active' => true,
            ]
        );
        app(PermissionRegistrar::class)->setPermissionsTeamId(0);
        $superAdmin->syncRoles(['super_admin_yayasan']);

        // 2. Admin Unit per sekolah
        $unitAdmins = [
            [$jagakarsa, 'admin.jagakarsa@sekolah-avicenna.sch.id', 'Admin Avicenna Jagakarsa'],
            [$cinere, 'admin.cinere@sekolah-avicenna.sch.id', 'Admin Avicenna Cinere'],
            [$pamulang, 'admin.pamulang@sekolah-avicenna.sch.id', 'Admin Avicenna Pamulang'],
        ];

        foreach ($unitAdmins as [$unit, $email, $name]) {
            $user = User::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'password' => Hash::make('Avicenna@2026!'),
                    'job_title' => 'Admin Unit ' . $unit->name,
                    'default_unit_id' => $unit->id,
                    'is_active' => true,
                ]
            );
            app(PermissionRegistrar::class)->setPermissionsTeamId($unit->id);
            $user->syncRoles(['admin_unit']);
        }

        // 3. Pengaturan Yayasan Global (school_unit_id = null)
        $globalSettings = [
            ['general', 'foundation_name', 'Yayasan Pendidikan Avicenna Prestasi', 'text'],
            ['general', 'copyright_start_year', '2019', 'text'],
            ['general', 'ai_assistant_enabled', '1', 'text'],
            ['ppdb', 'academic_year', '2026-2027', 'text'],
        ];

        foreach ($globalSettings as [$group, $key, $value, $type]) {
            SiteSetting::withoutUnitScope()->updateOrCreate(
                ['school_unit_id' => null, 'key' => $key],
                ['group' => $group, 'value' => $value, 'type' => $type, 'updated_by' => $superAdmin->id]
            );
        }

        // 4. Konten per Unit (Hero Slide, Visi Misi, Statistik, Fasilitas, Video, Sample Inbox)
        foreach ([$jagakarsa, $cinere, $pamulang] as $unit) {
            $unitSettings = [
                ['vision_mission', 'vision', 'Menjadi sekolah berkarakter kepemimpinan, unggul dalam sains dan teknologi, peduli lingkungan, serta berprestasi di tingkat nasional dan global.', 'text'],
                ['vision_mission', 'mission', json_encode([
                    'Menanamkan nilai kepemimpinan 7 Habits (Leader in Me) dalam keseharian warga sekolah.',
                    'Menyelenggarakan pembelajaran aktif berbasis sains, teknologi, literasi, dan riset.',
                    'Membangun budaya sekolah hijau yang peduli terhadap kelestarian lingkungan.',
                    'Membina potensi akademik dan non-akademik peserta didik secara berkelanjutan.',
                ], JSON_UNESCAPED_UNICODE), 'json'],
                ['general', 'hero_stats', json_encode([
                    ['label' => 'Keterserapan PTN / Kampus Favorit', 'value' => '94%'],
                    ['label' => 'Program Kepemimpinan', 'value' => 'Leader in Me'],
                    ['label' => 'Lingkungan Belajar', 'value' => 'Eco-School'],
                ], JSON_UNESCAPED_UNICODE), 'json'],
                ['social', 'instagram_url', 'https://instagram.com/sekolahavicenna', 'url'],
                ['social', 'youtube_url', 'https://youtube.com/@SekolahAvicenna', 'url'],
            ];

            foreach ($unitSettings as [$group, $key, $value, $type]) {
                SiteSetting::withoutUnitScope()->updateOrCreate(
                    ['school_unit_id' => $unit->id, 'key' => $key],
                    ['group' => $group, 'value' => $value, 'type' => $type, 'updated_by' => $superAdmin->id]
                );
            }

            HeroSlide::withoutUnitScope()->updateOrCreate(
                ['school_unit_id' => $unit->id, 'sort_order' => 1],
                [
                    'badge_text' => 'Indonesia Leadership School',
                    'title' => 'Sekolah Berkarakter',
                    'highlight_text' => 'Kepemimpinan',
                    'subtitle' => $unit->tagline,
                    'cta_label' => 'Daftar PPDB Sekarang',
                    'cta_url' => $unit->ppdb_portal_url ?? '#ppdb',
                    'secondary_cta_label' => 'Hubungi Unit',
                    'secondary_cta_url' => '/kontak',
                    'is_active' => true,
                ]
            );

            FeaturedVideo::withoutUnitScope()->updateOrCreate(
                ['school_unit_id' => $unit->id, 'sort_order' => 1],
                [
                    'title' => 'Profil & Budaya Kepemimpinan ' . $unit->name,
                    'youtube_video_id' => 'dQw4w9WgXcQ',
                    'placement' => 'home_featured',
                    'is_active' => true,
                ]
            );

            $facilities = [
                [
                    'slug' => 'ruang-kelas-digital-interaktif',
                    'name' => 'Ruang Kelas Digital Interaktif',
                    'category' => 'Akademik',
                    'short_description' => 'Ruang belajar ber-AC dengan smart display dan akses LMS Avicenna Pasti Bisa.',
                    'description_html' => '<p>Dilengkapi perangkat multimedia, pencahayaan ergonomis, serta tata ruang kolaboratif yang mendukung pembelajaran aktif.</p>',
                    'sort_order' => 1,
                ],
                [
                    'slug' => 'laboratorium-sains-komputer',
                    'name' => 'Laboratorium Sains & Komputer',
                    'category' => 'Sains & Teknologi',
                    'short_description' => 'Fasilitas praktikum IPA, robotik, dan literasi digital terpadu.',
                    'description_html' => '<p>Mendukung eksperimen sains terapan, pemrograman dasar, dan proyek riset siswa sesuai jenjang.</p>',
                    'sort_order' => 2,
                ],
                [
                    'slug' => 'perpustakaan-leadership-corner',
                    'name' => 'Perpustakaan & Leadership Corner',
                    'category' => 'Literasi',
                    'short_description' => 'Koleksi buku cetak & digital serta ruang diskusi kepemimpinan siswa.',
                    'description_html' => '<p>Area baca nyaman yang terhubung dengan Perpustakaan Digital Sekolah Avicenna untuk menumbuhkan budaya literasi.</p>',
                    'sort_order' => 3,
                ],
            ];

            foreach ($facilities as $facility) {
                Facility::withoutUnitScope()->updateOrCreate(
                    ['school_unit_id' => $unit->id, 'slug' => $facility['slug']],
                    array_merge($facility, ['is_active' => true])
                );
            }

            if (ContactMessage::withoutUnitScope()->where('school_unit_id', $unit->id)->count() === 0) {
                ContactMessage::withoutUnitScope()->create([
                    'school_unit_id' => $unit->id,
                    'name' => 'Ibu Ratna Sari',
                    'email' => 'ratna.sari@example.com',
                    'phone' => '081234567890',
                    'subject' => 'Informasi Jadwal Observasi PPDB ' . $unit->name,
                    'inquiry_type' => 'ppdb',
                    'message' => 'Mohon informasi jadwal kunjungan sekolah dan rincian biaya masuk tahun ajaran baru di ' . $unit->name . '.',
                    'source_page' => '/kontak',
                    'status' => 'unread',
                ]);
            }
        }
    }
}
