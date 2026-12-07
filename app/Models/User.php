<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Traits\HasRoles;

#[Fillable([
    'default_unit_id',
    'education_level_id',
    'name',
    'email',
    'password',
    'job_title',
    'avatar_url',
    'is_active',
    'last_login_at',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasRoles, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'last_login_at' => 'datetime',
        ];
    }

    public function defaultUnit(): BelongsTo
    {
        return $this->belongsTo(SchoolUnit::class, 'default_unit_id');
    }

    public function educationLevel(): BelongsTo
    {
        return $this->belongsTo(EducationLevel::class, 'education_level_id');
    }

    public function isSuperAdmin(): bool
    {
        $superRoleName = config('avicenna.roles.super_admin', 'super_admin_yayasan');

        return DB::table(config('permission.table_names.model_has_roles', 'model_has_roles'))
            ->join(
                config('permission.table_names.roles', 'roles'),
                'roles.id',
                '=',
                config('permission.table_names.model_has_roles', 'model_has_roles') . '.role_id'
            )
            ->where('model_has_roles.model_type', static::class)
            ->where('model_has_roles.model_id', $this->getKey())
            ->where('roles.name', $superRoleName)
            ->exists();
    }

    public function canAccessUnit(int $unitId): bool
    {
        if (! $this->is_active) {
            return false;
        }

        if ($this->isSuperAdmin()) {
            return true;
        }

        if ($this->default_unit_id === $unitId) {
            return true;
        }

        return DB::table(config('permission.table_names.model_has_roles', 'model_has_roles'))
            ->where('model_type', static::class)
            ->where('model_id', $this->getKey())
            ->where('school_unit_id', $unitId)
            ->exists();
    }
}
