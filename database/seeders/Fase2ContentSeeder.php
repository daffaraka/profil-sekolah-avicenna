<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\EducationLevel;
use App\Models\EducationLevelSection;
use App\Models\Post;
use App\Models\PpdbBrochure;
use App\Models\SchoolUnit;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;

class Fase2ContentSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Berita Sekolah', 'slug' => 'berita-sekolah', 'type' => 'news', 'description' => 'Kabar kegiatan terbaru dari unit sekolah Avicenna.'],
            ['name' => 'Prestasi Siswa & Guru', 'slug' => 'prestasi', 'type' => 'achievement', 'description' => 'Pencapaian akademik, riset, olahraga, dan kepemimpinan.'],
            ['name' => 'Buletin Avicenna', 'slug' => 'buletin', 'type' => 'bulletin', 'description' => 'Majalah digital dan buletin berkala Sekolah Avicenna.'],
        ];

        foreach ($categories as $cat) {
            Category::updateOrCreate(['slug' => $cat['slug']], $cat);
        }

        foreach (['Leader in Me', 'PPDB 2026', 'Olimpiade Sains', 'Eco School'] as $tagName) {
            Tag::updateOrCreate(
                ['slug' => str($tagName)->slug()->toString()],
                ['name' => $tagName]
            );
        }

        $sectionTemplates = [
            ['mengapa', 'Mengapa Memilih Jenjang Ini', '<p>Pendekatan pembelajaran aktif yang menumbuhkan karakter kepemimpinan, literasi digital, dan kepedulian sosial.</p>'],
            ['keunggulan', 'Keunggulan Program', '<p>Kurikulum nasional terintegrasi dengan penguatan sains, teknologi, serta pembiasaan karakter Islami dan kepemimpinan.</p>'],
            ['kurikulum', 'Kurikulum Pembelajaran', '<p>Pembelajaran berbasis proyek (Project-Based Learning) dengan pendampingan personal sesuai tahap perkembangan siswa.</p>'],
            ['leader_in_me', 'Leader in Me (7 Habits)', '<p>Mengimplementasikan 7 Kebiasaan Manusia yang Sangat Efektif dalam budaya kelas dan kepemimpinan harian siswa.</p>'],
            ['psikolog', 'Layanan Psikolog & Konseling', '<p>Pendampingan tumbuh kembang, pemetaan minat bakat, dan konsultasi berkala bersama orang tua.</p>'],
            ['volunteer', 'Komite & Orang Tua Relawan', '<p>Kolaborasi harmonis antara sekolah dan orang tua dalam mendukung program literasi dan kegiatan siswa.</p>'],
            ['kegiatan', 'Kegiatan Unggulan', '<p>Field trip edukatif, Leadership Day, Science Fair, dan pekan literasi tahunan.</p>'],
            ['ekstrakurikuler', 'Ekstrakurikuler', '<p>Robotik, Coding, Pramuka, Basket, Panahan, Paduan Suara, dan Karya Ilmiah Remaja.</p>'],
            ['prestasi', 'Sorotan Prestasi', '<p>Berbagai medali olimpiade sains, debat bahasa Inggris, dan kompetisi seni tingkat kota hingga nasional.</p>'],
        ];

        $levels = EducationLevel::withoutUnitScope()->get();
        foreach ($levels as $level) {
            if (empty($level->foundations_json)) {
                $level->update([
                    'principal_name' => 'Kepala ' . $level->name,
                    'principal_greeting_html' => '<p>Selamat datang di <strong>' . e($level->name) . '</strong>. Kami berkomitmen mendampingi setiap peserta didik bertumbuh menjadi pembelajar tangguh dan berkarakter pemimpin.</p>',
                    'foundations_json' => [
                        ['title' => 'Akademik', 'description' => 'Pembelajaran aktif berbasis sains, literasi, dan proyek terukur.'],
                        ['title' => 'Kepemimpinan', 'description' => 'Pembiasaan 7 Habits melalui program Leader in Me.'],
                        ['title' => 'Budaya', 'description' => 'Lingkungan ramah anak, religius, dan peduli kelestarian alam.'],
                    ],
                ]);
            }

            foreach ($sectionTemplates as $idx => [$key, $title, $html]) {
                EducationLevelSection::updateOrCreate(
                    ['education_level_id' => $level->id, 'section_key' => $key],
                    ['title' => $title, 'content_html' => $html, 'sort_order' => $idx + 1, 'is_active' => true]
                );
            }

            PpdbBrochure::withoutUnitScope()->updateOrCreate(
                [
                    'school_unit_id' => $level->school_unit_id,
                    'education_level_id' => $level->id,
                    'academic_year' => '2026-2027',
                ],
                [
                    'title' => 'Brosur PPDB ' . $level->name . ' 2026/2027',
                    'external_url' => 'https://drive.google.com/',
                    'registration_url' => 'https://ppdb.sekolah-avicenna.sch.id/',
                    'is_active' => true,
                ]
            );
        }

        $superAdmin = User::where('email', 'superadmin@sekolah-avicenna.sch.id')->first();
        $newsCat = Category::where('slug', 'berita-sekolah')->first();
        $achCat = Category::where('slug', 'prestasi')->first();

        // Konten Yayasan Global (tampil di seluruh 3 subdomain)
        Post::withoutUnitScope()->updateOrCreate(
            ['school_unit_id' => null, 'slug' => 'penerimaan-peserta-didik-baru-avicenna-2026-2027'],
            [
                'category_id' => $newsCat?->id,
                'author_id' => $superAdmin?->id,
                'title' => 'Penerimaan Peserta Didik Baru Avicenna Leadership School T.P 2026/2027',
                'excerpt' => 'Pendaftaran peserta didik baru untuk unit Jagakarsa, Cinere, dan Pamulang telah dibuka secara terpadu.',
                'content_html' => '<p>Yayasan Pendidikan Avicenna Prestasi resmi membuka pendaftaran peserta didik baru Tahun Pelajaran 2026/2027 untuk seluruh jenjang KB, TK, SD, SMP, dan SMA di unit Jagakarsa, Cinere, dan Pamulang.</p><p>Calon orang tua dapat mengunduh brosur digital atau menjadwalkan kunjungan observasi melalui halaman kontak unit tujuan.</p>',
                'meta_title' => 'PPDB Avicenna Leadership School 2026/2027',
                'meta_description' => 'Informasi resmi PPDB Avicenna Jagakarsa, Cinere, dan Pamulang Tahun Pelajaran 2026/2027.',
                'focus_keyword' => 'PPDB Sekolah Avicenna',
                'reading_time' => 2,
                'seo_score' => 90,
                'status' => 'published',
                'is_featured' => true,
                'published_at' => now()->subDays(2),
            ]
        );

        foreach (SchoolUnit::all() as $unit) {
            Post::withoutUnitScope()->updateOrCreate(
                ['school_unit_id' => $unit->id, 'slug' => 'leadership-day-' . $unit->code],
                [
                    'category_id' => $achCat?->id,
                    'author_id' => $superAdmin?->id,
                    'title' => 'Leadership Day & Panen Karya Siswa ' . $unit->name,
                    'excerpt' => 'Siswa mempresentasikan proyek kepemimpinan dan inovasi sains di hadapan orang tua.',
                    'content_html' => '<p>Kegiatan Leadership Day di ' . e($unit->name) . ' menampilkan keberanian siswa dalam memaparkan portofolio proyek, eksperimen sains, dan aksi kepedulian lingkungan.</p>',
                    'meta_title' => 'Leadership Day ' . $unit->name,
                    'meta_description' => 'Dokumentasi kegiatan Leadership Day dan prestasi siswa di ' . $unit->name,
                    'focus_keyword' => 'Leadership Day ' . $unit->name,
                    'reading_time' => 2,
                    'seo_score' => 85,
                    'status' => 'published',
                    'is_featured' => true,
                    'published_at' => now()->subDay(),
                ]
            );
        }
    }
}
