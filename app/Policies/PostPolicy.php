<?php

namespace App\Policies;

use App\Models\Post;
use App\Models\User;

class PostPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isSuperAdmin() || $user->can('posts.manage');
    }

    public function create(User $user): bool
    {
        return $user->isSuperAdmin() || $user->can('posts.manage');
    }

    public function update(User $user, Post $post): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        if (! $user->can('posts.manage')) {
            return false;
        }

        if ($post->school_unit_id === null) {
            return false;
        }

        return $user->canAccessUnit($post->school_unit_id);
    }

    public function delete(User $user, Post $post): bool
    {
        return $this->update($user, $post);
    }
}
