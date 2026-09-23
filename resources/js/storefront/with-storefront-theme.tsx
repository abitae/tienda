import type { ComponentType } from 'react';
import { StorefrontThemeProvider } from '@/storefront/theme-shell';
import { resolveStorefrontTemplate, STOREFRONT_TEMPLATES, type StorefrontTemplateKey } from '@/storefront/templates';

type PageMap = Partial<Record<StorefrontTemplateKey, ComponentType<any>>> & {
    megastore: ComponentType<any>;
};

export function withStorefrontTheme(pages: PageMap, fallback?: ComponentType<any>) {
    const defaultPage = fallback ?? pages.megastore;

    return function ThemedStorefrontPage(props: { settings?: { template_key?: string | null } }) {
        const template = resolveStorefrontTemplate(props.settings?.template_key);
        const Page = pages[template] ?? defaultPage;

        return (
            <StorefrontThemeProvider template={template}>
                <Page {...props} />
            </StorefrontThemeProvider>
        );
    };
}

export function themedPages(megastorePage: ComponentType<any>, themedPage: ComponentType<any>) {
    const map = { megastore: megastorePage } as PageMap;

    for (const template of STOREFRONT_TEMPLATES) {
        if (template.key === 'megastore') {
            continue;
        }

        map[template.key] = themedPage;
    }

    return withStorefrontTheme(map, themedPage);
}
