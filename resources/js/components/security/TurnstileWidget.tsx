import { useEffect, useRef } from 'react';

declare global {
    interface Window {
        turnstile?: {
            render: (
                container: HTMLElement,
                options: { sitekey: string; callback: (token: string) => void }
            ) => string;
            remove?: (widgetId: string) => void;
        };
    }
}

interface TurnstileWidgetProps {
    siteKey: string | null;
    onVerify: (token: string) => void;
    error?: string;
}

export default function TurnstileWidget({
    siteKey,
    onVerify,
    error,
}: TurnstileWidgetProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!siteKey || !containerRef.current) {
            return;
        }

        let widgetId: string | undefined;
        const renderWidget = () => {
            if (window.turnstile && containerRef.current) {
                widgetId = window.turnstile.render(containerRef.current, {
                    sitekey: siteKey,
                    callback: onVerify,
                });
            }
        };

        if (window.turnstile) {
            renderWidget();
        } else {
            const script = document.createElement('script');
            script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
            script.async = true;
            script.defer = true;
            script.onload = renderWidget;
            document.head.appendChild(script);
        }

        return () => {
            if (widgetId && window.turnstile?.remove) {
                window.turnstile.remove(widgetId);
            }
        };
    }, [siteKey, onVerify]);

    if (!siteKey) {
        return null;
    }

    return (
        <div className="space-y-1.5">
            <div ref={containerRef} />
            {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        </div>
    );
}
