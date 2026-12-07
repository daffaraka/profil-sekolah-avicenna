import '../css/app.css';
import '@phosphor-icons/web/regular';
import '@phosphor-icons/web/duotone';

import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { Provider } from 'react-redux';
import { store } from './store';

const appName = window.document.getElementsByTagName('title')[0]?.innerText || 'Avicenna School';

createInertiaApp({
    title: (title) => (title ? `${title}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx')
        ) as Promise<never>,
    setup({ el, App, props }) {
        if (!el) {
            return;
        }
        const root = createRoot(el);
        root.render(
            <Provider store={store}>
                <App {...props} />
            </Provider>
        );
    },
    progress: {
        color: '#2563eb',
    },
});
