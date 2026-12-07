<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Support\SchoolUnitContext;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! ($user instanceof User)) {
            return redirect()->route('login');
        }

        if (! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->with('error', 'Akun Anda sedang dinonaktifkan.');
        }

        $unitId = $this->unitContext->id();
        if ($unitId !== null && ! $user->canAccessUnit($unitId)) {
            abort(403, 'Anda tidak memiliki izin mengakses unit sekolah ini.');
        }

        return $next($request);
    }
}
