<?php

namespace App\Providers;

use App\Models\EducationLevel;
use App\Models\Post;
use App\Models\User;
use App\Policies\EducationLevelPolicy;
use App\Policies\PostPolicy;
use App\Support\SchoolUnitContext;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(SchoolUnitContext::class, fn () => new SchoolUnitContext());
    }

    public function boot(): void
    {
        Gate::policy(EducationLevel::class, EducationLevelPolicy::class);
        Gate::policy(Post::class, PostPolicy::class);

        Gate::before(function ($user, string $ability): ?bool {
            if ($user instanceof User && $user->isSuperAdmin()) {
                return true;
            }

            return null;
        });
    }
}
