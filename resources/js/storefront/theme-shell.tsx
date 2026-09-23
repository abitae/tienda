import { createContext, useContext } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { StorefrontShell, type StorefrontShellProps } from '@/storefront/components/storefront-shell';
import type { StorefrontTemplateKey } from '@/storefront/templates';
import { createThemedShell } from '@/storefront/themes/engine/themed-shell';

const shells: Record<StorefrontTemplateKey, ComponentType<StorefrontShellProps>> = {
    megastore: StorefrontShell,
    atelier: createThemedShell('atelier'),
    mercado: createThemedShell('mercado'),
    nordic: createThemedShell('nordic'),
    noir: createThemedShell('noir'),
    bazaar: createThemedShell('bazaar'),
    studio: createThemedShell('studio'),
    fresh: createThemedShell('fresh'),
    pulse: createThemedShell('pulse'),
    heritage: createThemedShell('heritage'),
};

export const StorefrontTemplateContext = createContext<StorefrontTemplateKey>('megastore');
const StorefrontShellContext = createContext<ComponentType<StorefrontShellProps>>(StorefrontShell);

export function StorefrontThemeProvider({
    template,
    children,
}: {
    template: StorefrontTemplateKey;
    children: ReactNode;
}) {
    return (
        <StorefrontTemplateContext.Provider value={template}>
            <StorefrontShellContext.Provider value={shells[template]}>{children}</StorefrontShellContext.Provider>
        </StorefrontTemplateContext.Provider>
    );
}

export function useStorefrontShell(): ComponentType<StorefrontShellProps> {
    return useContext(StorefrontShellContext);
}

export function useStorefrontTemplate(): StorefrontTemplateKey {
    return useContext(StorefrontTemplateContext);
}
