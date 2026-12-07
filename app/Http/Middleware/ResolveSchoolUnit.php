<?php

namespace App\Http\Middleware;

use App\Models\SchoolUnit;
use App\Models\User;
use App\Support\SchoolUnitContext;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Spatie\Permission\PermissionRegistrar;
use Symfony\Component\HttpFoundation\Response;

class ResolveSchoolUnit
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        $host = strtolower($request->getHost());
        $unit = $this->resolveUnitFromHost($request, $host);

        if (! $unit instanceof SchoolUnit) {
            abort(404, 'Unit sekolah tidak ditemukan atau subdomain tidak aktif.');
        }

        $request->attributes->set('subdomain_unit', $unit);

        $activeUnit = $this->resolveAdminUnitOverride($request, $unit);
        $this->unitContext->setUnit($activeUnit);

        $this->configurePermissionTeam($request->user(), $activeUnit);

        return $next($request);
    }

    private function resolveUnitFromHost(Request $request, string $host): ?SchoolUnit
    {
        $baseDomain = strtolower((string) config('avicenna.base_domain', 'sekolah-avicenna.sch.id'));

        // Domain utama berdiri sendiri dan tidak dilayani oleh aplikasi unit ini.
        if (in_array($host, [$baseDomain, 'www.' . $baseDomain], true)) {
            return null;
        }

        // 1. Cocokkan langsung dengan domain_full di database
        $unit = SchoolUnit::query()
            ->where('is_active', true)
            ->where('domain_full', $host)
            ->first();

        if ($unit instanceof SchoolUnit) {
            return $unit;
        }

        // 2. Ekstrak subdomain dari host lokal/staging (mis. jagakarsa.avicenna.test, cinere.localhost)
        $subdomain = $this->extractSubdomain($host, $baseDomain);
        if ($subdomain !== null) {
            return SchoolUnit::query()
                ->where('is_active', true)
                ->where('subdomain', $subdomain)
                ->first();
        }

        // 3. Fallback khusus local/testing saat akses langsung via localhost atau 127.0.0.1
        if (app()->environment(['local', 'testing']) && in_array($host, ['localhost', '127.0.0.1'], true)) {
            $requestedCode = $request->query('unit')
                ?? $request->session()->get('dev_unit_code')
                ?? config('avicenna.local_fallback_subdomain', 'jagakarsa');

            if (is_string($requestedCode) && $requestedCode !== '') {
                if ($request->query('unit')) {
                    $request->session()->put('dev_unit_code', strtolower($requestedCode));
                }

                return SchoolUnit::query()
                    ->where('is_active', true)
                    ->where('code', strtolower($requestedCode))
                    ->first();
            }
        }

        return null;
    }

    private function extractSubdomain(string $host, string $baseDomain): ?string
    {
        if (str_ends_with($host, '.' . $baseDomain)) {
            $sub = substr($host, 0, -strlen('.' . $baseDomain));

            return ($sub !== '' && ! str_contains($sub, '.')) ? $sub : null;
        }

        foreach (['.avicenna.test', '.localhost', '.test'] as $localSuffix) {
            if (str_ends_with($host, $localSuffix)) {
                $sub = substr($host, 0, -strlen($localSuffix));

                return ($sub !== '' && ! str_contains($sub, '.')) ? $sub : null;
            }
        }

        return null;
    }

    private function resolveAdminUnitOverride(Request $request, SchoolUnit $hostUnit): SchoolUnit
    {
        $user = $request->user();
        $isAdminRoute = $request->is('admin') || $request->is('admin/*');

        if (! $isAdminRoute || ! ($user instanceof User)) {
            return $hostUnit;
        }

        if (! $user->isSuperAdmin()) {
            if (! $user->canAccessUnit($hostUnit->id)) {
                Auth::logout();
                abort(403, 'Akun Anda tidak memiliki akses ke unit sekolah ini.');
            }

            return $hostUnit;
        }

        $switchedUnitId = $request->session()->get('admin_active_unit_id');
        if ($switchedUnitId !== null) {
            $switchedUnit = SchoolUnit::query()
                ->where('is_active', true)
                ->find((int) $switchedUnitId);

            if ($switchedUnit instanceof SchoolUnit) {
                return $switchedUnit;
            }
        }

        return $hostUnit;
    }

    private function configurePermissionTeam(mixed $user, SchoolUnit $activeUnit): void
    {
        $registrar = app(PermissionRegistrar::class);

        if ($user instanceof User && $user->isSuperAdmin()) {
            $registrar->setPermissionsTeamId(0);

            return;
        }

        $registrar->setPermissionsTeamId($activeUnit->id);
    }
}
