<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditLogService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLog,
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function create(): Response
    {
        return Inertia::render('auth/AuthLoginPage', [
            'seo' => [
                'title' => 'Masuk Portal Admin - ' . ($this->unitContext->getUnit()?->name ?? 'Avicenna'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $rules = [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['boolean'],
        ];

        if (config('avicenna.turnstile_enabled')) {
            $rules['cf_turnstile_response'] = ['required', Rule::turnstile()];
        }

        $validated = $request->validate($rules);

        $throttleKey = Str::transliterate(Str::lower($validated['email']) . '|' . $request->ip());
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            throw ValidationException::withMessages([
                'email' => "Terlalu banyak percobaan login. Silakan coba lagi dalam {$seconds} detik.",
            ]);
        }

        if (! Auth::attempt([
            'email' => $validated['email'],
            'password' => $validated['password'],
            'is_active' => true,
        ], (bool) ($validated['remember'] ?? false))) {
            RateLimiter::hit($throttleKey, 60);

            $this->auditLog->record(
                action: 'login_failed',
                module: 'auth',
                description: 'Percobaan login gagal untuk email ' . $validated['email'],
                subjectLabel: $validated['email'],
                request: $request,
            );

            throw ValidationException::withMessages([
                'email' => 'Email atau kata sandi tidak sesuai, atau akun sedang dinonaktifkan.',
            ]);
        }

        /** @var User $user */
        $user = Auth::user();
        $unit = $this->unitContext->getUnit();

        if ($unit !== null && ! $user->canAccessUnit($unit->id)) {
            Auth::logout();
            $this->auditLog->record(
                action: 'login_failed',
                module: 'auth',
                description: 'Akses ditolak karena akun tidak terdaftar pada unit ' . $unit->name,
                subject: $user,
                subjectLabel: $user->email,
                schoolUnitId: $unit->id,
                actor: $user,
                request: $request,
            );

            throw ValidationException::withMessages([
                'email' => 'Akun Anda tidak memiliki akses ke unit ' . $unit->name . '.',
            ]);
        }

        RateLimiter::clear($throttleKey);
        $request->session()->regenerate();

        $user->forceFill(['last_login_at' => now()])->save();

        $this->auditLog->record(
            action: 'login',
            module: 'auth',
            description: $user->name . ' berhasil masuk ke panel admin.',
            subject: $user,
            subjectLabel: $user->email,
            schoolUnitId: $unit?->id,
            actor: $user,
            request: $request,
        );

        return redirect()->intended(route('admin.dashboard'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        $user = $request->user();
        if ($user instanceof User) {
            $this->auditLog->record(
                action: 'logout',
                module: 'auth',
                description: $user->name . ' keluar dari panel admin.',
                subject: $user,
                subjectLabel: $user->email,
                actor: $user,
                request: $request,
            );
        }

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('public.home');
    }
}
