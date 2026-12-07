<?php

namespace App\Policies;

use App\Models\EducationLevel;
use App\Models\User;

class EducationLevelPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isSuperAdmin() || $user->can('jenjang.manage');
    }

    public function update(User $user, EducationLevel $level): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        if (! $user->can('jenjang.manage')) {
            return false;
        }

        if ($user->hasRole(config('avicenna.roles.admin_jenjang'))) {
            return $user->education_level_id !== null
                && $user->education_level_id === $level->id;
        }

        return $user->canAccessUnit($level->school_unit_id);
    }
}
