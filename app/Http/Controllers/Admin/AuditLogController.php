<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use App\Support\SchoolUnitContext;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $unitId = $this->unitContext->id();

        $module = $request->query('module', 'all');
        $action = $request->query('action', 'all');
        $scope = $request->query('scope', 'unit');

        $logs = AuditLog::query()
            ->with('schoolUnit:id,code,name')
            ->when(
                ! ($user->isSuperAdmin() && $scope === 'all') && $unitId !== null,
                fn ($q) => $q->where(fn ($sub) => $sub->where('school_unit_id', $unitId)->orWhereNull('school_unit_id'))
            )
            ->when($module !== 'all', fn ($q) => $q->where('module', $module))
            ->when($action !== 'all', fn ($q) => $q->where('action', $action))
            ->latest('created_at')
            ->limit(150)
            ->get();

        return Inertia::render('audit-trail/AuditLogsPage', [
            'logs' => $logs,
            'filters' => [
                'module' => $module,
                'action' => $action,
                'scope' => $scope,
            ],
        ]);
    }
}
