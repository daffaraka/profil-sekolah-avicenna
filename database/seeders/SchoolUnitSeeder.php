<?php

namespace Database\Seeders;

use App\Models\EducationLevel;
use App\Models\SchoolUnit;
use Illuminate\Database\Seeder;

class SchoolUnitSeeder extends Seeder
{
    public function run(): void
    {
        $units = [
            [
                'code' => 'jagakarsa',
                'name' => 'Avicenna Jagakarsa',
                'subdomain' => 'jagakarsa',
                'domain_full' => 'jagakarsa.sekolah-avicenna.sch.id',
                'tagline' => 'Sekolah Berkarakter Kepemimpinan di Jakarta Selatan (TK - SD - SMP - SMA)',
                'address' => 'Jl. M Kahfi II No.66, Jagakarsa, Jakarta Selatan, 12610, DKI Jakarta.',
                'phone' => '(021) 7888 4887 / (021) 7888 4942',
                'whatsapp_number' => '628118884887',
                'email' => 'jagakarsa@sekolah-avicenna.sch.id',
                'ppdb_portal_url' => 'https://ppdb.sekolah-avicenna.sch.id/',
                'accent_color' => '#2563eb',
                'levels' => [
                    ['code' => 'tk', 'name' => 'TK Avicenna Jagakarsa', 'slug' => 'tk', 'tagline' => 'Taman Kanak-Kanak Berbasis Karakter & Eksplorasi', 'sort_order' => 1],
                    ['code' => 'sd', 'name' => 'SD Avicenna Jagakarsa', 'slug' => 'sd', 'tagline' => 'Sekolah Dasar Berkarakter Kepemimpinan & Sains', 'sort_order' => 2],
                    ['code' => 'smp', 'name' => 'SMP Avicenna Jagakarsa', 'slug' => 'smp', 'tagline' => 'Sekolah Menengah Pertama Leader in Me & Riset', 'sort_order' => 3],
                    ['code' => 'sma', 'name' => 'SMA Avicenna Jagakarsa', 'slug' => 'sma', 'tagline' => 'Sekolah Menengah Atas Siap PTN & Universitas Global', 'sort_order' => 4],
                ],
            ],
            [
                'code' => 'cinere',
                'name' => 'Avicenna Cinere',
                'subdomain' => 'cinere',
                'domain_full' => 'cinere.sekolah-avicenna.sch.id',
                'tagline' => 'Sekolah Swasta Unggulan Berkarakter Kepemimpinan di Depok (SD - SMP - SMA)',
                'address' => 'Jl. Flamboyan Blok F, Cinere, Depok, 16514, Jawa Barat.',
                'phone' => '(021) 754 7516 / (021) 754 6953',
                'whatsapp_number' => '628117547516',
                'email' => 'cinere@sekolah-avicenna.sch.id',
                'ppdb_portal_url' => 'https://ppdb.sekolah-avicenna.sch.id/',
                'accent_color' => '#1d4ed8',
                'levels' => [
                    ['code' => 'sd', 'name' => 'SD Avicenna Cinere', 'slug' => 'sd', 'tagline' => 'Pondasi Literasi, Numerasi, dan 7 Habits', 'sort_order' => 1],
                    ['code' => 'smp', 'name' => 'SMP Avicenna Cinere', 'slug' => 'smp', 'tagline' => 'Pembentukan Kemandirian & Kepemimpinan Siswa', 'sort_order' => 2],
                    ['code' => 'sma', 'name' => 'SMA Avicenna Cinere', 'slug' => 'sma', 'tagline' => 'Akselerasi Prestasi Akademik & Kepemimpinan Global', 'sort_order' => 3],
                ],
            ],
            [
                'code' => 'pamulang',
                'name' => 'Avicenna Pamulang',
                'subdomain' => 'pamulang',
                'domain_full' => 'pamulang.sekolah-avicenna.sch.id',
                'tagline' => 'Pendidikan Anak Usia Dini Ramah Anak & Berkarakter di Tangerang Selatan (KB - TK)',
                'address' => 'Jl. Villa Pamulang Blok AJ (Sektor 1), Pondok Benda, Pamulang, Tangerang Selatan, 15416, Banten.',
                'phone' => '(021) 7470 5045 / (021) 743 1847',
                'whatsapp_number' => '628117470504',
                'email' => 'pamulang@sekolah-avicenna.sch.id',
                'ppdb_portal_url' => 'https://ppdb.sekolah-avicenna.sch.id/',
                'accent_color' => '#0284c7',
                'levels' => [
                    ['code' => 'kb', 'name' => 'KB Avicenna Pamulang', 'slug' => 'kb', 'tagline' => 'Kelompok Bermain Bermakna & Stimulasi Tumbuh Kembang', 'sort_order' => 1],
                    ['code' => 'tk', 'name' => 'TK Avicenna Pamulang', 'slug' => 'tk', 'tagline' => 'Taman Kanak-Kanak Ceria, Mandiri, & Berakhlak', 'sort_order' => 2],
                ],
            ],
        ];

        foreach ($units as $unitData) {
            $levels = $unitData['levels'];
            unset($unitData['levels']);

            $unit = SchoolUnit::updateOrCreate(
                ['code' => $unitData['code']],
                $unitData
            );

            foreach ($levels as $level) {
                EducationLevel::withoutUnitScope()->updateOrCreate(
                    [
                        'school_unit_id' => $unit->id,
                        'code' => $level['code'],
                    ],
                    [
                        'name' => $level['name'],
                        'slug' => $level['slug'],
                        'tagline' => $level['tagline'],
                        'sort_order' => $level['sort_order'],
                        'is_active' => true,
                    ]
                );
            }
        }
    }
}
