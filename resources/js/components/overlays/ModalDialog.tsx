import React from 'react';
import { cn } from '@/lib/cn';

interface ModalDialogProps {
    open: boolean;
    title: string;
    subtitle?: string;
    maxWidth?: 'md' | 'lg' | '2xl';
    onClose: () => void;
    children: React.ReactNode;
}

const WIDTH_CLASS = {
    md: 'max-w-md',
    lg: 'max-w-xl',
    '2xl': 'max-w-2xl',
};

export default function ModalDialog({
    open,
    title,
    subtitle,
    maxWidth = 'lg',
    onClose,
    children,
}: ModalDialogProps) {
    if (!open) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm">
            <div
                className={cn(
                    'w-full bg-white dark:bg-surface-800 rounded-xl border border-slate-200 dark:border-surface-700 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col',
                    WIDTH_CLASS[maxWidth]
                )}
            >
                <div className="px-5 py-4 border-b border-slate-200 dark:border-surface-700 flex items-start justify-between gap-4">
                    <div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                            {title}
                        </h3>
                        {subtitle && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-surface-700"
                        aria-label="Tutup dialog"
                    >
                        <i className="ph ph-x text-lg" />
                    </button>
                </div>
                <div className="p-5 overflow-y-auto">{children}</div>
            </div>
        </div>
    );
}
