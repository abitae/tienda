import { useContext } from 'react';
import { getThemeDefinition, type ThemeDefinition } from '@/storefront/themes/definitions';
import { StorefrontTemplateContext } from '@/storefront/theme-shell';

export function useThemeDefinition(): ThemeDefinition {
    const template = useContext(StorefrontTemplateContext);
    const theme = getThemeDefinition(template);

    if (!theme) {
        throw new Error('useThemeDefinition solo aplica a plantillas distintas de megastore');
    }

    return theme;
}
