<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Base Domain Aplikasi Multi-Unit
    |--------------------------------------------------------------------------
    | Domain utama (sekolah-avicenna.sch.id) berdiri sendiri, sedangkan aplikasi
    | ini melayani 3 subdomain unit (jagakarsa, cinere, pamulang).
    */
    'base_domain' => env('AVICENNA_BASE_DOMAIN', 'sekolah-avicenna.sch.id'),

    /*
    |--------------------------------------------------------------------------
    | Fallback Unit saat Akses Lokal (localhost / 127.0.0.1)
    |--------------------------------------------------------------------------
    | Digunakan hanya di environment local/testing bila tidak memakai subdomain.
    */
    'local_fallback_subdomain' => env('AVICENNA_LOCAL_UNIT', 'jagakarsa'),

    /*
    |--------------------------------------------------------------------------
    | Pengaturan Turnstile Anti-Bot
    |--------------------------------------------------------------------------
    */
    'turnstile_enabled' => env('TURNSTILE_ENABLED', false),

    /*
    |--------------------------------------------------------------------------
    | Role Constants
    |--------------------------------------------------------------------------
    */
    'roles' => [
        'super_admin' => 'super_admin_yayasan',
        'admin_unit' => 'admin_unit',
        'humas_editor' => 'humas_editor',
        'admin_jenjang' => 'admin_jenjang',
        'panitia_ppdb' => 'panitia_ppdb',
    ],
];
