import type { StorefrontTemplateKey } from '@/storefront/templates';

export type ThemeHeaderVariant =
    | 'centered'
    | 'marketplace'
    | 'split'
    | 'glass'
    | 'rail'
    | 'pill'
    | 'board'
    | 'boutique'
    | 'freshbar'
    | 'editorial';

export type ThemeHomeVariant =
    | 'lookbook'
    | 'dense'
    | 'calm'
    | 'cinematic'
    | 'deals'
    | 'mosaic'
    | 'aisles'
    | 'showcase'
    | 'story';

export type ThemeCatalogVariant =
    | 'sidebar'
    | 'top-filters'
    | 'dense-grid'
    | 'masonry'
    | 'aisle'
    | 'spec-grid';

export type ThemeProductVariant =
    | 'gallery'
    | 'split'
    | 'sticky-buy'
    | 'immersive'
    | 'compact'
    | 'story';

export type ThemeAtmosphere = 'paper' | 'grid' | 'soft' | 'noir' | 'warm' | 'dots' | 'leaf' | 'neon' | 'grain';

export type ThemeDefinition = {
    key: Exclude<StorefrontTemplateKey, 'megastore'>;
    label: string;
    fontFamily: string;
    displayFont?: string;
    googleFonts: string;
    surface: string;
    surfaceAlt: string;
    ink: string;
    muted: string;
    border: string;
    card: string;
    accentFallback: string;
    accentSoftFallback: string;
    header: ThemeHeaderVariant;
    home: ThemeHomeVariant;
    catalog: ThemeCatalogVariant;
    product: ThemeProductVariant;
    radius: string;
    maxWidth: string;
    dark: boolean;
    atmosphere: ThemeAtmosphere;
    shadow: string;
    cardRadius: string;
};

export const THEME_DEFINITIONS: Record<Exclude<StorefrontTemplateKey, 'megastore'>, ThemeDefinition> = {
    atelier: {
        key: 'atelier',
        label: 'Atelier',
        fontFamily: '"Source Sans 3", sans-serif',
        displayFont: '"Fraunces", Georgia, serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Source+Sans+3:wght@400;500;600;700&display=swap',
        surface: '#f4efe6',
        surfaceAlt: '#ebe3d6',
        ink: '#1c1917',
        muted: '#78716c',
        border: '#d6d3d1',
        card: '#fffaf3',
        accentFallback: '#1c1917',
        accentSoftFallback: '#a8a29e',
        header: 'editorial',
        home: 'lookbook',
        catalog: 'masonry',
        product: 'gallery',
        radius: '0.25rem',
        cardRadius: '0.35rem',
        maxWidth: '74rem',
        dark: false,
        atmosphere: 'paper',
        shadow: '0 24px 60px -36px rgba(28,25,23,0.35)',
    },
    mercado: {
        key: 'mercado',
        label: 'Mercado',
        fontFamily: '"IBM Plex Sans", sans-serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap',
        surface: '#f4f4f5',
        surfaceAlt: '#e4e4e7',
        ink: '#09090b',
        muted: '#52525b',
        border: '#d4d4d8',
        card: '#ffffff',
        accentFallback: '#facc15',
        accentSoftFallback: '#18181b',
        header: 'marketplace',
        home: 'dense',
        catalog: 'dense-grid',
        product: 'compact',
        radius: '0.4rem',
        cardRadius: '0.5rem',
        maxWidth: '82rem',
        dark: false,
        atmosphere: 'grid',
        shadow: '0 12px 28px -18px rgba(24,24,27,0.35)',
    },
    nordic: {
        key: 'nordic',
        label: 'Nordic',
        fontFamily: '"DM Sans", sans-serif',
        displayFont: '"Literata", Georgia, serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Literata:opsz,wght@7..72,500;7..72,700&display=swap',
        surface: '#f7f8f5',
        surfaceAlt: '#eef1ea',
        ink: '#1f2933',
        muted: '#6b7280',
        border: '#d7ddd4',
        card: '#ffffff',
        accentFallback: '#2f6f5e',
        accentSoftFallback: '#a7c4b5',
        header: 'centered',
        home: 'calm',
        catalog: 'sidebar',
        product: 'split',
        radius: '1.25rem',
        cardRadius: '1.35rem',
        maxWidth: '74rem',
        dark: false,
        atmosphere: 'soft',
        shadow: '0 28px 70px -40px rgba(47,111,94,0.35)',
    },
    noir: {
        key: 'noir',
        label: 'Noir',
        fontFamily: '"Manrope", sans-serif',
        displayFont: '"Cormorant Garamond", Georgia, serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&display=swap',
        surface: '#0b0b0d',
        surfaceAlt: '#16161a',
        ink: '#f5f5f4',
        muted: '#a8a29e',
        border: '#2a2724',
        card: '#121215',
        accentFallback: '#d4af37',
        accentSoftFallback: '#44403c',
        header: 'glass',
        home: 'cinematic',
        catalog: 'masonry',
        product: 'immersive',
        radius: '0.15rem',
        cardRadius: '0.2rem',
        maxWidth: '80rem',
        dark: true,
        atmosphere: 'noir',
        shadow: '0 30px 80px -30px rgba(212,175,55,0.2)',
    },
    bazaar: {
        key: 'bazaar',
        label: 'Bazaar',
        fontFamily: '"Nunito", sans-serif',
        displayFont: '"Nunito", sans-serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800;900&display=swap',
        surface: '#fff7ed',
        surfaceAlt: '#ffedd5',
        ink: '#1e1b4b',
        muted: '#6b7280',
        border: '#fdba74',
        card: '#ffffff',
        accentFallback: '#ea580c',
        accentSoftFallback: '#fb923c',
        header: 'board',
        home: 'deals',
        catalog: 'top-filters',
        product: 'sticky-buy',
        radius: '1.5rem',
        cardRadius: '1.35rem',
        maxWidth: '82rem',
        dark: false,
        atmosphere: 'warm',
        shadow: '0 20px 50px -28px rgba(234,88,12,0.35)',
    },
    studio: {
        key: 'studio',
        label: 'Studio',
        fontFamily: '"Space Grotesk", sans-serif',
        displayFont: '"Space Grotesk", sans-serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap',
        surface: '#f8fafc',
        surfaceAlt: '#e2e8f0',
        ink: '#0f172a',
        muted: '#64748b',
        border: '#cbd5e1',
        card: '#ffffff',
        accentFallback: '#0ea5e9',
        accentSoftFallback: '#38bdf8',
        header: 'split',
        home: 'mosaic',
        catalog: 'masonry',
        product: 'split',
        radius: '0.75rem',
        cardRadius: '0.9rem',
        maxWidth: '78rem',
        dark: false,
        atmosphere: 'dots',
        shadow: '0 22px 55px -32px rgba(14,165,233,0.35)',
    },
    fresh: {
        key: 'fresh',
        label: 'Fresh',
        fontFamily: '"Outfit", sans-serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap',
        surface: '#f0fdf4',
        surfaceAlt: '#dcfce7',
        ink: '#14532d',
        muted: '#3f6212',
        border: '#86efac',
        card: '#ffffff',
        accentFallback: '#16a34a',
        accentSoftFallback: '#4ade80',
        header: 'freshbar',
        home: 'aisles',
        catalog: 'aisle',
        product: 'compact',
        radius: '999px',
        cardRadius: '1.5rem',
        maxWidth: '80rem',
        dark: false,
        atmosphere: 'leaf',
        shadow: '0 18px 42px -26px rgba(22,163,74,0.35)',
    },
    pulse: {
        key: 'pulse',
        label: 'Pulse',
        fontFamily: '"Sora", sans-serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&display=swap',
        surface: '#020617',
        surfaceAlt: '#0f172a',
        ink: '#e2e8f0',
        muted: '#94a3b8',
        border: '#1e293b',
        card: '#0b1220',
        accentFallback: '#22d3ee',
        accentSoftFallback: '#0891b2',
        header: 'rail',
        home: 'showcase',
        catalog: 'spec-grid',
        product: 'sticky-buy',
        radius: '1rem',
        cardRadius: '1.1rem',
        maxWidth: '82rem',
        dark: true,
        atmosphere: 'neon',
        shadow: '0 0 40px -12px rgba(34,211,238,0.35)',
    },
    heritage: {
        key: 'heritage',
        label: 'Heritage',
        fontFamily: '"Source Sans 3", sans-serif',
        displayFont: '"Libre Baskerville", Georgia, serif',
        googleFonts: 'https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Source+Sans+3:wght@400;500;600;700&display=swap',
        surface: '#faf6f0',
        surfaceAlt: '#f3e8d8',
        ink: '#292524',
        muted: '#78716c',
        border: '#d6d3d1',
        card: '#fffdf8',
        accentFallback: '#9a3412',
        accentSoftFallback: '#c2410c',
        header: 'boutique',
        home: 'story',
        catalog: 'sidebar',
        product: 'story',
        radius: '0.5rem',
        cardRadius: '0.65rem',
        maxWidth: '72rem',
        dark: false,
        atmosphere: 'grain',
        shadow: '0 24px 55px -34px rgba(154,52,18,0.28)',
    },
};

export function getThemeDefinition(key: StorefrontTemplateKey): ThemeDefinition | null {
    if (key === 'megastore') {
        return null;
    }

    return THEME_DEFINITIONS[key];
}
