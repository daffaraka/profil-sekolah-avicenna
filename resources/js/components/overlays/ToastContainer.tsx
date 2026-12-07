import { useEffect } from 'react';
import { cn } from '@/lib/cn';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { dismissToast } from '@/store/uiSlice';
import type { ToastVariant } from '@/types/dashboard';

const VARIANT_STYLES: Record<ToastVariant, string> = {
    success: 'bg-emerald-600 text-white border-emerald-500',
    error: 'bg-rose-600 text-white border-rose-500',
    warning: 'bg-amber-500 text-slate-950 border-amber-400',
    info: 'bg-brand-600 text-white border-brand-500',
};

const ICON_MAP: Record<ToastVariant, string> = {
    success: 'ph-duotone ph-check-circle',
    error: 'ph-duotone ph-warning-circle',
    warning: 'ph-duotone ph-warning',
    info: 'ph-duotone ph-info',
};

export default function ToastContainer() {
    const dispatch = useAppDispatch();
    const toasts = useAppSelector((state) => state.ui.toasts);

    useEffect(() => {
        if (toasts.length === 0) {
            return;
        }
        const latest = toasts[toasts.length - 1];
        const timer = window.setTimeout(() => {
            dispatch(dismissToast(latest.id));
        }, 4500);
        return () => window.clearTimeout(timer);
    }, [dispatch, toasts]);

    if (toasts.length === 0) {
        return null;
    }

    return (
        <div className="fixed bottom-20 lg:bottom-6 right-4 z-[80] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={cn(
                        'pointer-events-auto rounded-xl border px-4 py-3 shadow-xl flex items-start gap-3 transition-all',
                        VARIANT_STYLES[toast.variant]
                    )}
                >
                    <i className={cn(ICON_MAP[toast.variant], 'text-lg shrink-0 mt-0.5')} />
                    <p className="text-sm font-medium flex-1">{toast.message}</p>
                    <button
                        type="button"
                        onClick={() => dispatch(dismissToast(toast.id))}
                        className="opacity-80 hover:opacity-100"
                        aria-label="Tutup notifikasi"
                    >
                        <i className="ph ph-x text-base" />
                    </button>
                </div>
            ))}
        </div>
    );
}
