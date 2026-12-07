import ModalDialog from './ModalDialog';

interface ConfirmModalProps {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    processing?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmModal({
    open,
    title,
    message,
    confirmLabel = 'Ya, Lanjutkan',
    processing = false,
    onConfirm,
    onCancel,
}: ConfirmModalProps) {
    return (
        <ModalDialog open={open} title={title} maxWidth="md" onClose={onCancel}>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{message}</p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={processing}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-surface-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-surface-700"
                >
                    Batal
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={processing}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-60"
                >
                    {processing ? 'Memproses...' : confirmLabel}
                </button>
            </div>
        </ModalDialog>
    );
}
