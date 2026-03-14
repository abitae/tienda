import type { StorefrontPageProps, StorefrontVisualSettings } from '@/storefront/types';

export const defaultStorefrontSettings: StorefrontVisualSettings = {
    accent_color: '#dc2626',
    accent_color_soft: '#f97316',
    store_name: 'Tienda Virtual',
    store_tagline: 'Compra online',
    store_description: 'Catalogo conectado, carrito por sesion y checkout integrado.',
    topbar_message: '',
    hero_search_placeholder: 'Busca por nombre, marca o SKU',
    home_categories_title: 'Categorias destacadas',
    home_categories_subtitle: 'Explora por categoria',
    home_brands_title: 'Explora por marca',
    home_brands_subtitle: 'Marcas visibles de la tienda',
    home_featured_title: 'Destacados',
    home_featured_subtitle: 'Selecciones del catalogo',
    topbar_links: [],
    store_policies: [],
    social_links: [],
    payment_badges: [],
    home_featured_cards: [],
    newsletter_title: '',
    newsletter_description: '',
    footer_legal: 'Todos los derechos reservados.',
};

export const defaultStorefrontPageProps: StorefrontPageProps = {
    navigationCategories: [],
    quickCategories: [],
    heroBanners: [],
    promoBanners: [],
    featuredBrands: [],
    categoryFloors: [],
    benefitItems: [],
    footerColumns: [],
    paymentGateways: [],
    branches: [],
    settings: defaultStorefrontSettings,
};
