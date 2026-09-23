export interface StorefrontCategory {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    products_count: number;
    image?: string | null;
    children?: Array<{
        id: number;
        name: string;
        slug: string;
    }>;
}

export interface StorefrontProductImage {
    id: number;
    url: string | null;
    alt_text: string;
    is_main: boolean;
}

export interface StorefrontProduct {
    id: number;
    name: string;
    slug: string;
    sku: string;
    brand?: string | null;
    brand_entity?: {
        id: number;
        name: string;
        slug: string;
        logo?: string | null;
    } | null;
    short_description?: string | null;
    description?: string | null;
    price: number;
    sale_price?: number | null;
    featured: boolean;
    requires_shipping: boolean;
    track_stock: boolean;
    stock: number;
    image?: string | null;
    gallery: StorefrontProductImage[];
    category?: {
        id: number;
        name: string;
        slug: string;
    } | null;
}

export interface StorefrontStoreInfo {
    name: string;
    legal_name?: string | null;
    city?: string | null;
    phone?: string | null;
    email?: string | null;
    logo?: string | null;
}

export interface StorefrontBrand {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    logo?: string | null;
    cover_image?: string | null;
}

export interface StorefrontGateway {
    code: string;
    name: string;
    description?: string | null;
}

export interface StorefrontCulqiCheckoutConfig {
    script_url: string;
    public_key: string;
    settings: {
        title: string;
        currency: string;
        amount: number;
        order?: string;
        xculqirsaid?: string | null;
        rsapublickey?: string | null;
    };
    options?: {
        lang?: string;
        modal?: boolean;
        container?: string;
        paymentMethods?: Record<string, boolean>;
        paymentMethodsSort?: string[];
        installments?: boolean;
        installmentsMax?: number;
    };
    client?: {
        email?: string | null;
    };
    appearance?: {
        theme?: string;
        menuType?: 'sidebar' | 'sliderTop' | 'select';
        hiddenCulqiLogo?: boolean;
        hiddenBanner?: boolean;
        hiddenToolBarAmount?: boolean;
        hiddenEmail?: boolean;
        buttonCardPayText?: string | null;
        logo?: string | null;
        defaultStyle?: {
            bannerColor?: string | null;
            buttonBackground?: string | null;
            buttonTextColor?: string | null;
            linksColor?: string | null;
            menuColor?: string | null;
            priceColor?: string | null;
        };
    };
    embed?: boolean;
}

export interface StorefrontPaymentIntentView {
    id: number;
    status: string;
    gateway?: string | null;
    gateway_code?: string | null;
    checkout_url?: string | null;
    checkout?: StorefrontCulqiCheckoutConfig | null;
    public_key?: string | null;
    preference_id?: string | null;
    sandbox?: boolean;
    session_token?: string | null;
    merchant_code?: string | null;
    transaction_id?: string | null;
    key_rsa?: string | null;
    expires_at?: string | null;
}

export interface StorefrontBanner {
    id: number;
    section_key: string;
    title?: string | null;
    subtitle?: string | null;
    description?: string | null;
    image?: string | null;
    mobile_image?: string | null;
    cta_label?: string | null;
    cta_url?: string | null;
    badge?: string | null;
    background_style?: string | null;
}

export interface StorefrontFeatureItem {
    id: number;
    title: string;
    subtitle?: string | null;
    description?: string | null;
    icon?: string | null;
    url?: string | null;
    badge?: string | null;
}

export interface StorefrontFooterColumn {
    id: number;
    section_key: string;
    title?: string | null;
    subtitle?: string | null;
    items: StorefrontFeatureItem[];
}

export interface StorefrontCategoryFloor {
    id: number;
    title: string;
    product_source: string;
    category: StorefrontCategory;
    banner?: StorefrontBanner | null;
    products: StorefrontProduct[];
}

export interface StorefrontVisualSettings {
    template_key?: string | null;
    accent_color?: string | null;
    accent_color_soft?: string | null;
    store_name?: string | null;
    store_tagline?: string | null;
    store_description?: string | null;
    topbar_message?: string | null;
    hero_search_placeholder?: string | null;
    home_categories_title?: string | null;
    home_categories_subtitle?: string | null;
    home_brands_title?: string | null;
    home_brands_subtitle?: string | null;
    home_featured_title?: string | null;
    home_featured_subtitle?: string | null;
    topbar_links: Array<{ label: string; url: string }>;
    store_policies: Array<{ label: string; value: string }>;
    social_links: Array<{ label: string; url: string }>;
    payment_badges: Array<{ label: string }>;
    home_featured_cards: Array<{
        title: string;
        eyebrow?: string | null;
        description?: string | null;
        cta_label?: string | null;
        cta_url?: string | null;
        product_source?: string | null;
    }>;
    newsletter_title?: string | null;
    newsletter_description?: string | null;
    footer_legal?: string | null;
}

export interface StorefrontPageProps {
    navigationCategories: StorefrontCategory[];
    quickCategories: StorefrontCategory[];
    heroBanners: StorefrontBanner[];
    promoBanners: StorefrontBanner[];
    featuredBrands: StorefrontBrand[];
    categoryFloors: StorefrontCategoryFloor[];
    benefitItems: StorefrontFeatureItem[];
    footerColumns: StorefrontFooterColumn[];
    paymentGateways: StorefrontGateway[];
    branches: StorefrontBranchOption[];
    settings: StorefrontVisualSettings;
    storefrontAuth?: {
        account?: {
            id: number;
            email: string;
            avatar?: string | null;
            provider?: string | null;
            is_active: boolean;
        } | null;
        customer?: {
            id: number;
            display_name: string;
            first_name?: string | null;
            last_name?: string | null;
            business_name?: string | null;
            email?: string | null;
            phone?: string | null;
            document_type?: string | null;
            document_number?: string | null;
        } | null;
    };
    flash?: {
        success?: string | null;
        error?: string | null;
        status?: string | null;
    };
}

export interface StorefrontBranchOption {
    id: number;
    name: string;
    address?: string | null;
}

export interface StorefrontCartItem {
    id: number;
    productId: number;
    name: string;
    slug: string;
    price: number;
    image?: string | null;
    quantity: number;
    maxQuantity?: number;
}

export interface StorefrontCartState {
    id: number;
    branch_id?: number | null;
    subtotal: number;
    tax_total: number;
    discount_total: number;
    total: number;
    items: StorefrontCartItem[];
}
