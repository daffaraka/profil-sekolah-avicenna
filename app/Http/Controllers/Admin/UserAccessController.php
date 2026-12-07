<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EducationLevel;
use App\Models\SchoolUnit;
use App\Models\User;
use App\Services\AuditLogService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class UserAccessController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(Request $request): Response
    {
        /** @var User $actor */
        $actor = $request->user();
        $unit = $this->unitContext->getUnit();
        $unitId = $unit?->id;

        $usersQuery = User::query()
            ->with(['defaultUnit:id,code,name', 'educationLevel:id,code,name'])
            ->orderBy('name');

        if (! $actor->isSuperAdmin() && $unitId !== null) {
            $usersQuery->where('default_unit_id', $unitId);
        }

        $users = $usersQuery->get()->map(function (User $u) use ($unitId): array {
            $registrar = app(PermissionRegistrar::class);
            if ($u->isSuperAdmin()) {
                $registrar->setPermissionsTeamId(0);
            } else {
                $registrar->setPermissionsTeamId($u->default_unit_id ?? $unitId);
            }

            return [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'job_title' => $u->job_title,
                'default_unit_id' => $u->default_unit_id,
                'default_unit_name' => $u->defaultUnit?->name ?? 'Lintas Yayasan',
                'education_level_id' => $u->education_level_id,
                'education_level_name' => $u->educationLevel?->name,
                'is_active' => $u->is_active,
                'last_login_at' => $u->last_login_at?->toIso8601String(),
                'roles' => $u->getRoleNames()->values()->all(),
            ];
        });

        // Kembalikan team registrar ke konteks aktor aktif
        app(PermissionRegistrar::class)->setPermissionsTeamId(
            $actor->isSuperAdmin() ? 0 : $unitId
        );

        $availableRoles = Role::query()
            ->when(! $actor->isSuperAdmin(), fn ($q) => $q->where('name', '!=', config('avicenna.roles.super_admin')))
            ->orderBy('name')
            ->pluck('name');

        return Inertia::render('user-access/UserRoleManagementPage', [
            'users' => $users,
            'availableRoles' => $availableRoles,
            'units' => SchoolUnit::where('is_active', true)->orderBy('id')->get(['id', 'code', 'name']),
            'levels' => EducationLevel::withoutUnitScope()
                ->where('is_active', true)
                ->orderBy('school_unit_id')
                ->orderBy('sort_order')
                ->get(['id', 'school_unit_id', 'code', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $unit = $this->unitContext->getUnit();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', Password::min(8)->mixedCase()->numbers()],
            'job_title' => ['nullable', 'string', 'max:120'],
            'default_unit_id' => ['nullable', 'integer', 'exists:school_units,id'],
            'education_level_id' => ['nullable', 'integer', 'exists:education_levels,id'],
            'role' => ['required', 'string', Rule::exists('roles', 'name')],
            'is_active' => ['boolean'],
        ]);

        if (! $actor->isSuperAdmin() && $validated['role'] === config('avicenna.roles.super_admin')) {
            abort(403, 'Tidak diizinkan membuat akun Super Admin Yayasan.');
        }

        $targetUnitId = $actor->isSuperAdmin()
            ? ($validated['default_unit_id'] ?? $unit?->id)
            : $unit?->id;

        $user = User::create([
            'name' => strip_tags($validated['name']),
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'job_title' => $validated['job_title'] ? strip_tags($validated['job_title']) : null,
            'default_unit_id' => $targetUnitId,
            'education_level_id' => $validated['education_level_id'] ?? null,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        $teamId = $validated['role'] === config('avicenna.roles.super_admin') ? 0 : (int) $targetUnitId;
        app(PermissionRegistrar::class)->setPermissionsTeamId($teamId);
        $user->syncRoles([$validated['role']]);

        // Restore actor team context
        app(PermissionRegistrar::class)->setPermissionsTeamId(
            $actor->isSuperAdmin() ? 0 : $unit?->id
        );

        $this->auditLog->record(
            action: 'created',
            module: 'users',
            description: 'Membuat akun staf baru ' . $user->email . ' dengan role ' . $validated['role'],
            subject: $user,
            subjectLabel: $user->email,
            newValues: ['role' => $validated['role'], 'default_unit_id' => $targetUnitId],
            request: $request,
        );

        return back()->with('success', 'Akun staf ' . $user->name . ' berhasil dibuat.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        /** @var User $actor */
        $actor = $request->user();
        $unit = $this->unitContext->getUnit();

        if (! $actor->isSuperAdmin() && $user->default_unit_id !== $unit?->id) {
            abort(403, 'Anda hanya dapat mengelola akun pada unit Anda.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'job_title' => ['nullable', 'string', 'max:120'],
            'default_unit_id' => ['nullable', 'integer', 'exists:school_units,id'],
            'education_level_id' => ['nullable', 'integer', 'exists:education_levels,id'],
            'role' => ['required', 'string', Rule::exists('roles', 'name')],
            'is_active' => ['boolean'],
        ]);

        if (! $actor->isSuperAdmin() && $validated['role'] === config('avicenna.roles.super_admin')) {
            abort(403, 'Tidak diizinkan memberikan role Super Admin Yayasan.');
        }

        $oldValues = [
            'name' => $user->name,
            'default_unit_id' => $user->default_unit_id,
            'is_active' => $user->is_active,
        ];

        $targetUnitId = $actor->isSuperAdmin()
            ? ($validated['default_unit_id'] ?? $user->default_unit_id ?? $unit?->id)
            : $unit?->id;

        $user->update([
            'name' => strip_tags($validated['name']),
            'job_title' => $validated['job_title'] ? strip_tags($validated['job_title']) : null,
            'default_unit_id' => $targetUnitId,
            'education_level_id' => $validated['education_level_id'] ?? null,
            'is_active' => (bool) ($validated['is_active'] ?? $user->is_active),
        ]);

        $teamId = $validated['role'] === config('avicenna.roles.super_admin') ? 0 : (int) $targetUnitId;
        app(PermissionRegistrar::class)->setPermissionsTeamId($teamId);
        $user->syncRoles([$validated['role']]);

        app(PermissionRegistrar::class)->setPermissionsTeamId(
            $actor->isSuperAdmin() ? 0 : $unit?->id
        );

        $this->auditLog->record(
            action: 'role_changed',
            module: 'users',
            description: 'Memperbarui akses & role akun ' . $user->email . ' ke ' . $validated['role'],
            subject: $user,
            subjectLabel: $user->email,
            oldValues: $oldValues,
            newValues: ['role' => $validated['role'], 'default_unit_id' => $targetUnitId, 'is_active' => $user->is_active],
            request: $request,
        );

        return back()->with('success', 'Data & hak akses ' . $user->name . ' berhasil diperbarui.');
    }
}
