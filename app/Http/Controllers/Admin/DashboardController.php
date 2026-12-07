<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\ContactMessage;
use App\Models\EducationLevel;
use App\Models\Facility;
use App\Models\HeroSlide;
use App\Models\SchoolUnit;
use App\Models\User;
use App\Services\AuditLogService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(): Response
    {
        $unit = $this->unitContext->getUnit();
        $unitId = $unit?->id;

        $totalMessages = ContactMessage::count();
        $unreadMessages = ContactMessage::where('status', 'unread')->count();
        $activeFacilities = Facility::where('is_active', true)->count();
        $activeLevelsCount = EducationLevel::where('is_active', true)->count();
        $activeSlides = HeroSlide::where('is_active', true)->count();

        $inquiryDistribution = ContactMessage::query()
            ->selectRaw('inquiry_type, COUNT(*) as total')
            ->groupBy('inquiry_type')
            ->pluck('total', 'inquiry_type')
            ->toArray();

        $recentMessages = ContactMessage::query()
            ->with('educationLevel:id,code,name')
            ->latest()
            ->limit(8)
            ->get(['id', 'education_level_id', 'name', 'email', 'subject', 'inquiry_type', 'status', 'created_at']);

        $recentAudits = AuditLog::query()
            ->when($unitId !== null, fn ($q) => $q->where(fn ($sub) => $sub->where('school_unit_id', $unitId)->orWhereNull('school_unit_id')))
            ->latest('created_at')
            ->limit(6)
            ->get(['id', 'actor_name', 'action', 'module', 'description', 'created_at']);

        return Inertia::render('dashboard-overview/DashboardOverviewPage', [
            'stats' => [
                'total_messages' => $totalMessages,
                'unread_messages' => $unreadMessages,
                'active_facilities' => $activeFacilities,
                'active_levels' => $activeLevelsCount,
                'active_slides' => $activeSlides,
            ],
            'inquiryDistribution' => [
                'ppdb' => (int) ($inquiryDistribution['ppdb'] ?? 0),
                'akademik' => (int) ($inquiryDistribution['akademik'] ?? 0),
                'kunjungan' => (int) ($inquiryDistribution['kunjungan'] ?? 0),
                'karir' => (int) ($inquiryDistribution['karir'] ?? 0),
                'lainnya' => (int) ($inquiryDistribution['lainnya'] ?? 0),
            ],
            'recentMessages' => $recentMessages,
            'recentAudits' => $recentAudits,
        ]);
    }

    public function switchUnit(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        if (! $user->isSuperAdmin()) {
            abort(403, 'Hanya Super Admin Yayasan yang dapat berpindah konteks unit.');
        }

        $validated = $request->validate([
            'school_unit_id' => ['required', 'integer', 'exists:school_units,id'],
        ]);

        $targetUnit = SchoolUnit::where('is_active', true)->findOrFail((int) $validated['school_unit_id']);
        $request->session()->put('admin_active_unit_id', $targetUnit->id);

        $this->auditLog->record(
            action: 'unit_switched',
            module: 'auth',
            description: $user->name . ' beralih konteks pengelolaan ke ' . $targetUnit->name . '.',
            subject: $targetUnit,
            subjectLabel: $targetUnit->name,
            schoolUnitId: $targetUnit->id,
            actor: $user,
            request: $request,
        );

        return back()->with('success', 'Konteks unit aktif dialihkan ke ' . $targetUnit->name . '.');
    }
}
