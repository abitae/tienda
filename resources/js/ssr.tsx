import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import ReactDOMServer from 'react-dom/server';
import { StorefrontCartProvider } from '@/storefront/context/storefront-cart-context';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const adminPages = import.meta.glob('./pages/**/*.tsx');
const storefrontPages = import.meta.glob('./storefront/pages/**/*.tsx');

createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => (title ? `${title} - ${appName}` : appName),
        resolve: (name) => {
            if (name.startsWith('storefront/')) {
                return resolvePageComponent(
                    `./storefront/pages/${name.replace('storefront/', '')}.tsx`,
                    storefrontPages,
                );
            }

            return resolvePageComponent(
                `./pages/${name}.tsx`,
                adminPages,
            );
        },
        setup: ({ App, props }) => {
            return (
                <StorefrontCartProvider>
                    <App {...props} />
                </StorefrontCartProvider>
            );
        },
    }),
);
