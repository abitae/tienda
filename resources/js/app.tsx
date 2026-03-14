import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from '@/contexts/AuthContext';
import { initializeTheme } from '@/hooks/use-appearance';
import { StorefrontCartProvider } from '@/storefront/context/storefront-cart-context';
import type { AuthUser } from '@/types/entities';
import '../css/app.css';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const adminPages = import.meta.glob('./pages/**/*.tsx');
const storefrontPages = import.meta.glob('./storefront/pages/**/*.tsx');

createInertiaApp({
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
    setup({ el, App, props }) {
        const root = createRoot(el);
        const pageProps = (props as { initialPage?: { props?: { auth?: { user?: unknown } } } }).initialPage?.props ?? (props as { auth?: { user?: unknown } });
        const initialUser = pageProps?.auth?.user ?? null;

        root.render(
            <StrictMode>
                <StorefrontCartProvider>
                    <AuthProvider initialUser={initialUser as AuthUser | null}>
                        <App {...props} />
                    </AuthProvider>
                </StorefrontCartProvider>
            </StrictMode>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
