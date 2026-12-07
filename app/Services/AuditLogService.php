<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use App\Support\SchoolUnitContext;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class AuditLogService
{
    /**
     * @param array<string, mixed>|null $oldValues
     * @param array<string, mixed>|null $newValues
     */
    public function record(
        string $action,
        string $module,
        string $description,
        ?Model $subject = null,
        ?string $subjectLabel = null,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?int $schoolUnitId = null,
        ?User $actor = null,
        ?Request $request = null,
    ): AuditLog {
        $req = $request ?? (app()->bound('request') ? request() : null);
        $user = $actor ?? ($req?->user());
        $resolvedUnitId = $schoolUnitId
            ?? ($subject?->getAttribute('school_unit_id'))
            ?? (app()->bound(SchoolUnitContext::class) ? app(SchoolUnitContext::class)->id() : null);

        $actorRole = null;
        if ($user instanceof User) {
            $actorRole = $user->isSuperAdmin()
                ? config('avicenna.roles.super_admin')
                : ($user->roles()->first()?->name ?? 'staff');
        }

        return AuditLog::create([
            'school_unit_id' => $resolvedUnitId,
            'actor_id' => $user?->id,
            'actor_name' => $user?->name ?? 'System / Guest',
            'actor_role' => $actorRole,
            'action' => $action,
            'module' => $module,
            'subject_type' => $subject ? $subject::class : null,
            'subject_id' => $subject?->getKey(),
            'subject_label' => $subjectLabel,
            'description' => mb_substr($description, 0, 500),
            'old_values' => $this->maskSensitiveFields($oldValues),
            'new_values' => $this->maskSensitiveFields($newValues),
            'ip_address' => $req?->ip(),
            'user_agent' => $req?->userAgent() ? mb_substr((string) $req->userAgent(), 0, 500) : null,
            'url' => $req?->fullUrl() ? mb_substr($req->fullUrl(), 0, 500) : null,
            'method' => $req?->method(),
            'created_at' => now(),
        ]);
    }

    /**
     * @param array<string, mixed>|null $values
     * @return array<string, mixed>|null
     */
    private function maskSensitiveFields(?array $values): ?array
    {
        if ($values === null) {
            return null;
        }

        $sensitiveKeys = ['password', 'remember_token', 'token', 'secret', 'api_key'];
        foreach ($values as $key => $val) {
            if (in_array(strtolower((string) $key), $sensitiveKeys, true)) {
                $values[$key] = '[REDACTED]';
            }
        }

        return $values;
    }
}
