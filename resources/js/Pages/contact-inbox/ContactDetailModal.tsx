import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import ModalDialog from '@/components/overlays/ModalDialog';
import FormSelect from '@/components/forms/FormSelect';
import FormTextarea from '@/components/forms/FormTextarea';
import StatusPill from '@/components/pills/StatusPill';
import { postJson } from '@/lib/csrf';
import { useAppDispatch } from '@/store/hooks';
import { pushToast } from '@/store/uiSlice';
import type { ContactMessageItem, MessageStatus } from '@/types/school';

interface ContactDetailModalProps {
    open: boolean;
    message: ContactMessageItem | null;
    onClose: () => void;
}

export default function ContactDetailModal({
    open,
    message,
    onClose,
}: ContactDetailModalProps) {
    const dispatch = useAppDispatch();
    const [aiLoading, setAiLoading] = useState(false);
    const [aiSuggestion, setAiSuggestion] = useState<{
        suggested_inquiry_type: string;
        summary: string;
        suggested_reply: string;
    } | null>(null);

    const { data, setData, put, processing } = useForm<{
        status: MessageStatus;
        admin_notes: string;
    }>({
        status: 'read',
        admin_notes: '',
    });

    useEffect(() => {
        if (message) {
            setData({
                status: message.status === 'unread' ? 'read' : message.status,
                admin_notes: message.admin_notes ?? '',
            });
            setAiSuggestion(null);
        }
    }, [message, open]);

    if (!message) {
        return null;
    }

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        put(`/admin/messages/${message.id}`, { onSuccess: onClose });
    };

    const handleAiTriage = async () => {
        setAiLoading(true);
        try {
            const res = await postJson<{
                suggested_inquiry_type: string;
                summary: string;
                suggested_reply: string;
            }>(`/admin/ai/messages/${message.id}/triage`, {});
            setAiSuggestion(res);
            setData('admin_notes', `Ringkasan AI: ${res.summary}\n\nDraf Balasan:\n${res.suggested_reply}`);
            dispatch(pushToast({ variant: 'success', message: 'Analisis & draf balasan AI siap.' }));
        } catch (err) {
            dispatch(
                pushToast({
                    variant: 'error',
                    message: err instanceof Error ? err.message : 'Gagal menjalankan triase AI.',
                })
            );
        } finally {
            setAiLoading(false);
        }
    };

    return (
        <ModalDialog
            open={open}
            title={message.subject}
            subtitle={`Dari ${message.name} (${message.email})`}
            maxWidth="2xl"
            onClose={onClose}
        >
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusPill label={message.inquiry_type.toUpperCase()} tone="indigo" withDot={false} />
                        {message.education_level && (
                            <StatusPill label={message.education_level.name} tone="blue" withDot={false} />
                        )}
                        {message.phone && (
                            <span className="text-slate-500 dark:text-slate-400">Telp/WA: {message.phone}</span>
                        )}
                    </div>

                    <button
                        type="button"
                        disabled={aiLoading}
                        onClick={handleAiTriage}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold disabled:opacity-60"
                    >
                        <i className="ph-duotone ph-sparkle text-sm" />
                        <span>{aiLoading ? 'Menganalisis...' : 'Triase & Draf Balasan AI'}</span>
                    </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-surface-900 border border-slate-200 dark:border-surface-700 text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                    {message.message}
                </div>

                {aiSuggestion && (
                    <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-1">
                        <p className="font-bold text-amber-900 dark:text-amber-200">
                            Rekomendasi Kategori: {aiSuggestion.suggested_inquiry_type.toUpperCase()}
                        </p>
                        <p className="text-amber-800 dark:text-amber-300">{aiSuggestion.summary}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <FormSelect
                        label="Status Penanganan"
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value as MessageStatus)}
                        options={[
                            { value: 'unread', label: 'Belum Dibaca' },
                            { value: 'read', label: 'Sudah Dibaca' },
                            { value: 'replied', label: 'Sudah Dibalas' },
                            { value: 'archived', label: 'Diarsipkan' },
                        ]}
                    />

                    <FormTextarea
                        label="Catatan Internal & Draf Balasan"
                        rows={5}
                        placeholder="Catat tindak lanjut atau ringkasan balasan..."
                        value={data.admin_notes}
                        onChange={(e) => setData('admin_notes', e.target.value)}
                    />

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-surface-700 text-sm font-medium"
                        >
                            Tutup
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-60"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Status'}
                        </button>
                    </div>
                </form>
            </div>
        </ModalDialog>
    );
}
