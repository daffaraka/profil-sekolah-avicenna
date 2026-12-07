<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SchoolUnitSeeder::class,
            RolePermissionSeeder::class,
            InitialContentSeeder::class,
            Fase2ContentSeeder::class,
        ]);
    }
}
