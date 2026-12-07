<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            'dashboard.view',
            'settings.manage',
            'hero.manage',
            'facilities.manage',
            'jenjang.manage',
            'posts.manage',
            'media.manage',
            'gallery.manage',
            'ppdb.manage',
            'messages.view',
            'messages.manage',
            'analytics.view',
            'audit.view',
            'users.manage',
            'redirects.manage',
            'ai.use',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $rolesMatrix = [
            'super_admin_yayasan' => $permissions,
            'admin_unit' => [
                'dashboard.view',
                'settings.manage',
                'hero.manage',
                'facilities.manage',
                'jenjang.manage',
                'posts.manage',
                'media.manage',
                'gallery.manage',
                'ppdb.manage',
                'messages.view',
                'messages.manage',
                'analytics.view',
                'audit.view',
                'users.manage',
                'redirects.manage',
                'ai.use',
            ],
            'humas_editor' => [
                'dashboard.view',
                'posts.manage',
                'media.manage',
                'gallery.manage',
                'ai.use',
            ],
            'admin_jenjang' => [
                'dashboard.view',
                'jenjang.manage',
                'media.manage',
                'ai.use',
            ],
            'panitia_ppdb' => [
                'dashboard.view',
                'ppdb.manage',
                'messages.view',
                'messages.manage',
                'ai.use',
            ],
        ];

        // Buat role template global (school_unit_id = null) agar bisa di-assign per unit via team_id
        app(PermissionRegistrar::class)->setPermissionsTeamId(null);

        foreach ($rolesMatrix as $roleName => $rolePermissions) {
            $role = Role::firstOrCreate([
                'name' => $roleName,
                'guard_name' => 'web',
                'school_unit_id' => null,
            ]);
            $role->syncPermissions($rolePermissions);
        }
    }
}
