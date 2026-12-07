import { useState } from 'react';
import ModalDialog from '@/components/overlays/ModalDialog';
import FormTextarea from '@/components/forms/FormTextarea';
import FormInput from '@/components/forms/FormInput';
import { postJson } from '@/lib/csrf';
import { useAppDispatch } from '@/store/hooks';
import { pushToast } from '@/store/uiSlice';

interface AiDraftModalProps {
    open: boolean;
    contextLabel: string;
    onInsertHtml: (html: string) => void;
    onClose: () => void;
}

export default function AiDraftModal({
    open,
    contextLabel,
    onInsertHtml,
    onClose,
}: AiDraftModalProps) {
    const dispatch = useAppDispatch();
    const [topic, setTopic] = useState('');
    const [tone, setTone] = useState('formal hangat dan inspiratif');
    const [loading, setLoading] = useState(false);

    const handleGenerate = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!topic.trim()) return;

        setLoading(true);
        try {
            const res = await postJson<{ html: string }>('/admin/ai/generate-draft', {
                topic,
                tone,
                context: contextLabel,
            });
            onInsertHtml(res.html);
            setTopic('');
            onClose();
            dispatch(pushToast({ variant: 'success', message: 'Draf AI berhasil disisipkan ke editor.' }));
        } catch (err) {
            dispatch(
                pushToast({
                    variant: 'error',
                    message: err instanceof Error ? err.message : 'Gagal menghasilkan draf AI.',
                })
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <ModalDialog
            open={open}
            title="AI Writing Assistant (Google Gemini)"
            subtitle={`Konteks: ${contextLabel}`}
            maxWidth="lg"
            onClose={onClose}
        >
            <form onSubmit={handleGenerate} className="space-y-4">
                <FormTextarea
                    label="Poin-Poin atau Ringkasan Materi"
                    rows={4}
                    required
                    placeholder="Contoh: Siswa SMP Avicenna meraih juara 1 olimpiade sains tingkat kota, dilaksanakan Sabtu lalu..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                />

                <FormInput
                    label="Gaya Bahasa"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                />

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg border border-slate-300 dark:border-surface-700 text-sm font-medium"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-60"
                    >
                        {loading ? 'Menyusun Draf...' : 'Buat Draf dengan Gemini'}
                    </button>
                </div>
            </form>
        </ModalDialog>
    );
}
