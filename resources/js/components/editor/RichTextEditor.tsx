import { useEffect, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { cn } from '@/lib/cn';
import MediaLibraryModal from './MediaLibraryModal';
import AiDraftModal from './AiDraftModal';
import type { MediaAsset } from '@/types/school';

interface RichTextEditorProps {
    label?: string;
    value: string;
    onChange: (html: string) => void;
    aiContext?: string;
    mediaCollection?: MediaAsset['collection'];
    error?: string;
}

export default function RichTextEditor({
    label,
    value,
    onChange,
    aiContext = 'artikel sekolah',
    mediaCollection = 'post',
    error,
}: RichTextEditorProps) {
    const [mediaOpen, setMediaOpen] = useState(false);
    const [aiOpen, setAiOpen] = useState(false);

    const editor = useEditor({
        extensions: [StarterKit],
        content: value,
        editorProps: {
            attributes: {
                class: 'prose prose-sm dark:prose-invert max-w-none min-h-[200px] px-4 py-3 focus:outline-none',
            },
        },
        onUpdate: ({ editor: ed }) => {
            onChange(ed.getHTML());
        },
    });

    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value || '', { emitUpdate: false });
        }
    }, [value, editor]);

    if (!editor) {
        return null;
    }

    const toolbarBtn = (
        active: boolean,
        onClick: () => void,
        text: string,
        title: string
    ) => (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className={cn(
                'px-2.5 py-1 rounded-md text-xs font-bold transition-colors',
                active
                    ? 'bg-brand-600 text-white'
                    : 'bg-white dark:bg-surface-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-surface-700'
            )}
        >
            {text}
        </button>
    );

    const handleInsertMedia = (asset: MediaAsset) => {
        if (asset.mime_type.startsWith('image/')) {
            const safeAlt = (asset.alt_text ?? asset.file_name).replace(/"/g, '&quot;');
            editor.chain().focus().insertContent(`<img src="${asset.url}" alt="${safeAlt}" />`).run();
        } else {
            editor
                .chain()
                .focus()
                .insertContent(`<p><a href="${asset.url}" target="_blank" rel="noreferrer">${asset.file_name}</a></p>`)
                .run();
        }
    };

    return (
        <div className="space-y-1.5">
            {label && (
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {label}
                </label>
            )}

            <div
                className={cn(
                    'rounded-lg border overflow-hidden bg-white dark:bg-surface-900',
                    error ? 'border-rose-500' : 'border-slate-300 dark:border-surface-700'
                )}
            >
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-100 dark:bg-surface-800 border-b border-slate-200 dark:border-surface-700">
                    <div className="flex flex-wrap items-center gap-1.5">
                        {toolbarBtn(
                            editor.isActive('bold'),
                            () => editor.chain().focus().toggleBold().run(),
                            'B',
                            'Tebal'
                        )}
                        {toolbarBtn(
                            editor.isActive('italic'),
                            () => editor.chain().focus().toggleItalic().run(),
                            'I',
                            'Miring'
                        )}
                        {toolbarBtn(
                            editor.isActive('heading', { level: 2 }),
                            () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
                            'H2',
                            'Heading 2'
                        )}
                        {toolbarBtn(
                            editor.isActive('heading', { level: 3 }),
                            () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
                            'H3',
                            'Heading 3'
                        )}
                        {toolbarBtn(
                            editor.isActive('bulletList'),
                            () => editor.chain().focus().toggleBulletList().run(),
                            'List',
                            'Daftar Poin'
                        )}
                        {toolbarBtn(
                            editor.isActive('blockquote'),
                            () => editor.chain().focus().toggleBlockquote().run(),
                            'Quote',
                            'Kutipan'
                        )}
                        <button
                            type="button"
                            onClick={() => setMediaOpen(true)}
                            className="px-2.5 py-1 rounded-md text-xs font-semibold bg-white dark:bg-surface-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                        >
                            + Media
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setAiOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold"
                    >
                        <i className="ph-duotone ph-sparkle text-sm" />
                        <span>Bantu Tulis AI</span>
                    </button>
                </div>

                <EditorContent editor={editor} />
            </div>

            {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

            <MediaLibraryModal
                open={mediaOpen}
                collection={mediaCollection}
                onSelect={handleInsertMedia}
                onClose={() => setMediaOpen(false)}
            />

            <AiDraftModal
                open={aiOpen}
                contextLabel={aiContext}
                onInsertHtml={(html) => {
                    editor.chain().focus().setContent(html, { emitUpdate: true }).run();
                    onChange(html);
                }}
                onClose={() => setAiOpen(false)}
            />
        </div>
    );
}
