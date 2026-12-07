import { useEffect, useState } from 'react';
import ModalDialog from '@/components/overlays/ModalDialog';
import { getCsrfToken, postJson } from '@/lib/csrf';
import { useAppDispatch } from '@/store/hooks';
import { pushToast } from '@/store/uiSlice';
import type { MediaAsset } from '@/types/school';

interface MediaLibraryModalProps {
    open: boolean;
    collection?: MediaAsset['collection'];
    accept?: string;
    onSelect: (asset: MediaAsset) => void;
    onClose: () => void;
}

export default function MediaLibraryModal({
    open,
    collection = 'post',
    accept = 'image/jpeg,image/png,image/webp,application/pdf',
    onSelect,
    onClose,
}: MediaLibraryModalProps) {
    const dispatch = useAppDispatch();
    const [assets, setAssets] = useState<MediaAsset[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [altText, setAltText] = useState('');
    const [aiLoadingId, setAiLoadingId] = useState<number | null>(null);

    const loadAssets = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/admin/media?collection=${collection}`, {
                headers: { Accept: 'application/json' },
            });
            const json = await res.json();
            setAssets(json.assets ?? []);
        } catch {
            dispatch(pushToast({ variant: 'error', message: 'Gagal memuat Media Library.' }));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            loadAssets();
        }
    }, [open, collection]);

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('collection', collection);
        if (altText.trim()) {
            formData.append('alt_text', altText.trim());
        }

        try {
            const res = await fetch('/admin/media', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: formData,
            });
            const json = await res.json();
            if (!res.ok) {
                throw new Error(json.message ?? 'Upload gagal.');
            }
            setAssets((prev) => [json.asset, ...prev]);
            setAltText('');
            dispatch(pushToast({ variant: 'success', message: 'File diunggah ke Media Library.' }));
        } catch (err) {
            dispatch(
                pushToast({
                    variant: 'error',
                    message: err instanceof Error ? err.message : 'Upload gagal.',
                })
            );
        } finally {
            setUploading(false);
            event.target.value = '';
        }
    };

    const handleAiAlt = async (asset: MediaAsset) => {
        setAiLoadingId(asset.id);
        try {
            const res = await postJson<{ alt_text: string }>(`/admin/ai/media/${asset.id}/alt-text`, {
                context_hint: asset.file_name,
            });
            setAssets((prev) =>
                prev.map((a) => (a.id === asset.id ? { ...a, alt_text: res.alt_text } : a))
            );
            dispatch(pushToast({ variant: 'success', message: 'Alt-text AI berhasil dibuat.' }));
        } catch (err) {
            dispatch(
                pushToast({
                    variant: 'error',
                    message: err instanceof Error ? err.message : 'Gagal membuat alt-text AI.',
                })
            );
        } finally {
            setAiLoadingId(null);
        }
    };

    return (
        <ModalDialog
            open={open}
            title="Pilih atau Unggah Media"
            subtitle={`Koleksi: ${collection}`}
            maxWidth="2xl"
            onClose={onClose}
        >
            <div className="space-y-4">
                <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-surface-700 bg-slate-50 dark:bg-surface-900 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                            type="text"
                            value={altText}
                            onChange={(e) => setAltText(e.target.value)}
                            placeholder="Alt text / keterangan gambar (opsional)"
                            className="rounded-lg border border-slate-300 dark:border-surface-700 bg-white dark:bg-surface-800 px-3 py-2 text-xs"
                        />
                        <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold cursor-pointer">
                            <i className="ph ph-upload-simple text-base" />
                            <span>{uploading ? 'Mengunggah...' : 'Unggah File Baru'}</span>
                            <input
                                type="file"
                                accept={accept}
                                disabled={uploading}
                                onChange={handleUpload}
                                className="hidden"
                            />
                        </label>
                    </div>
                </div>

                {loading ? (
                    <p className="text-center text-sm text-slate-500 py-8">Memuat aset media...</p>
                ) : assets.length === 0 ? (
                    <p className="text-center text-sm text-slate-500 py-8">
                        Belum ada aset di koleksi ini. Unggah file baru di atas.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
                        {assets.map((asset) => {
                            const isImage = asset.mime_type.startsWith('image/');
                            return (
                                <div
                                    key={asset.id}
                                    className="rounded-lg border border-slate-200 dark:border-surface-700 bg-white dark:bg-surface-900 overflow-hidden flex flex-col"
                                >
                                    {isImage ? (
                                        <img
                                            src={asset.url}
                                            alt={asset.alt_text ?? asset.file_name}
                                            className="h-24 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-24 flex items-center justify-center bg-rose-50 dark:bg-rose-950/30 text-rose-600">
                                            <i className="ph-duotone ph-file-pdf text-3xl" />
                                        </div>
                                    )}
                                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                                        <div>
                                            <p className="text-[11px] font-semibold truncate">{asset.file_name}</p>
                                            <p className="text-[10px] text-slate-400 truncate">
                                                {asset.alt_text ?? 'Belum ada alt-text'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    onSelect(asset);
                                                    onClose();
                                                }}
                                                className="flex-1 px-2 py-1 rounded-md bg-brand-600 text-white text-[11px] font-semibold hover:bg-brand-700"
                                            >
                                                Pilih
                                            </button>
                                            {isImage && (
                                                <button
                                                    type="button"
                                                    disabled={aiLoadingId === asset.id}
                                                    onClick={() => handleAiAlt(asset)}
                                                    className="px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[11px] font-semibold"
                                                    title="Buat Alt-Text dengan Gemini AI"
                                                >
                                                    {aiLoadingId === asset.id ? '...' : 'AI Alt'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </ModalDialog>
    );
}
