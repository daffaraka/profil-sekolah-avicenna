<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Services\AuditLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ContactInboxController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(Request $request): Response
    {
        $status = $request->query('status');
        $inquiryType = $request->query('inquiry_type');
        $search = $request->query('search');

        $messages = ContactMessage::query()
            ->with(['educationLevel:id,code,name', 'handler:id,name'])
            ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($inquiryType && $inquiryType !== 'all', fn ($q) => $q->where('inquiry_type', $inquiryType))
            ->when($search, function ($q, string $term): void {
                $q->where(function ($sub) use ($term): void {
                    $sub->where('name', 'like', "%{$term}%")
                        ->orWhere('email', 'like', "%{$term}%")
                        ->orWhere('subject', 'like', "%{$term}%");
                });
            })
            ->latest()
            ->get();

        $counts = [
            'all' => ContactMessage::count(),
            'unread' => ContactMessage::where('status', 'unread')->count(),
            'read' => ContactMessage::where('status', 'read')->count(),
            'replied' => ContactMessage::where('status', 'replied')->count(),
            'archived' => ContactMessage::where('status', 'archived')->count(),
        ];

        return Inertia::render('contact-inbox/ContactInboxPage', [
            'messages' => $messages,
            'counts' => $counts,
            'filters' => [
                'status' => $status ?? 'all',
                'inquiry_type' => $inquiryType ?? 'all',
                'search' => $search ?? '',
            ],
        ]);
    }

    public function update(Request $request, ContactMessage $contactMessage): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['unread', 'read', 'replied', 'archived'])],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $old = $contactMessage->only(['status', 'admin_notes']);

        $contactMessage->update([
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $contactMessage->admin_notes,
            'handled_by' => $request->user()?->id,
        ]);

        $this->auditLog->record(
            action: 'updated',
            module: 'messages',
            description: 'Memperbarui status pesan "' . $contactMessage->subject . '" menjadi ' . $validated['status'],
            subject: $contactMessage,
            subjectLabel: $contactMessage->subject,
            oldValues: $old,
            newValues: $contactMessage->only(['status', 'admin_notes']),
            request: $request,
        );

        return back()->with('success', 'Status pesan berhasil diperbarui.');
    }

    public function bulkUpdateStatus(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
            'status' => ['required', Rule::in(['read', 'replied', 'archived'])],
        ]);

        $updated = ContactMessage::query()
            ->whereIn('id', $validated['ids'])
            ->update([
                'status' => $validated['status'],
                'handled_by' => $request->user()?->id,
            ]);

        $this->auditLog->record(
            action: 'updated',
            module: 'messages',
            description: "Memperbarui status {$updated} pesan secara massal menjadi {$validated['status']}.",
            newValues: ['ids' => $validated['ids'], 'status' => $validated['status']],
            request: $request,
        );

        return back()->with('success', "{$updated} pesan berhasil diperbarui.");
    }

    public function destroy(Request $request, ContactMessage $contactMessage): RedirectResponse
    {
        $old = $contactMessage->only(['name', 'email', 'subject']);
        $contactMessage->delete();

        $this->auditLog->record(
            action: 'deleted',
            module: 'messages',
            description: 'Menghapus pesan kontak dari ' . $old['name'],
            subjectLabel: $old['subject'],
            oldValues: $old,
            request: $request,
        );

        return back()->with('success', 'Pesan kontak berhasil dihapus.');
    }
}
