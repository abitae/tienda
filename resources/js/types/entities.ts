/** User from API (auth/me, login) */
export interface AuthUser {
    id: number;
    name: string;
    last_name: string;
    email: string;
    phone?: string | null;
    avatar?: string | null;
    is_active: boolean;
    company_id: number | null;
    branch_id: number | null;
    company?: Company | null;
    branch?: Branch | null;
    roles?: string[];
    created_at?: string;
}

export interface Company {
    id: number;
    name: string;
    legal_name?: string;
    tax_id?: string;
    email?: string;
    phone?: string;
    logo?: string | null;
    currency?: string;
    timezone?: string;
    country?: string;
    city?: string;
    address?: string;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface Branch {
    id: number;
    company_id: number;
    name: string;
    code: string;
    sunat_establishment_code?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    manager_name?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    is_main: boolean;
    is_active: boolean;
    company?: Company;
    created_at?: string;
    updated_at?: string;
}

export interface Category {
    id: number;
    company_id: number;
    parent_id: number | null;
    name: string;
    slug: string;
    description?: string | null;
    image?: string | null;
    sort_order?: number;
    seo_title?: string | null;
    seo_description?: string | null;
    is_active: boolean;
    parent?: Category | null;
    children?: Category[];
    created_at?: string;
    updated_at?: string;
}

export interface Brand {
    id: number;
    company_id: number;
    name: string;
    slug: string;
    description?: string | null;
    logo?: string | null;
    cover_image?: string | null;
    is_active: boolean;
    is_featured: boolean;
    sort_order?: number;
    seo_title?: string | null;
    seo_description?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface Tag {
    id: number;
    company_id: number;
    name: string;
    slug: string;
    created_at?: string;
    updated_at?: string;
}

export interface Product {
    id: number;
    company_id: number;
    category_id: number | null;
    name: string;
    slug: string;
    sku: string;
    short_description?: string | null;
    description?: string | null;
    barcode?: string | null;
    brand_id?: number | null;
    brand?: string | null;
    brand_entity?: Brand | null;
    sunat_unit_code?: string | null;
    sunat_product_code?: string | null;
    price: string;
    sale_price?: string | null;
    cost_price?: string | null;
    tax_rate?: string | null;
    affectation_igv_code?: string | null;
    status: string;
    is_active: boolean;
    featured: boolean;
    track_stock: boolean;
    allow_backorders: boolean;
    requires_shipping: boolean;
    category?: Category | null;
    tags?: Tag[];
    images?: ProductImage[];
    created_at?: string;
    updated_at?: string;
}

export interface ProductImage {
    id: number;
    product_id: number;
    image_path: string;
    url?: string;
    sort_order?: number;
    alt_text?: string | null;
    is_main: boolean;
}

export interface StorefrontBanner {
    id: number;
    company_id: number;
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
    is_active: boolean;
    starts_at?: string | null;
    ends_at?: string | null;
    sort_order?: number;
}

export interface StorefrontFeatureItem {
    id: number;
    title: string;
    subtitle?: string | null;
    description?: string | null;
    icon?: string | null;
    url?: string | null;
    badge?: string | null;
    is_active: boolean;
    sort_order?: number;
}

export interface StorefrontFeatureGroup {
    id: number;
    company_id: number;
    section_key: string;
    group_type: string;
    title?: string | null;
    subtitle?: string | null;
    icon?: string | null;
    is_active: boolean;
    sort_order?: number;
    items?: StorefrontFeatureItem[];
}

export interface StorefrontCategoryFloor {
    id: number;
    company_id: number;
    category_id: number;
    banner_id?: number | null;
    title_override?: string | null;
    product_source: string;
    product_limit: number;
    is_active: boolean;
    sort_order?: number;
    category?: Category | null;
    banner?: StorefrontBanner | null;
}

export interface StorefrontSetting {
    id: number;
    company_id: number;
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
    home_featured_cards: Array<{ title: string; eyebrow?: string | null; description?: string | null; cta_label?: string | null; cta_url?: string | null; product_source?: string | null }>;
    newsletter_title?: string | null;
    newsletter_description?: string | null;
    footer_legal?: string | null;
}

export interface ProductStock {
    id: number;
    company_id: number;
    branch_id: number;
    product_id: number;
    stock: number;
    reserved_stock: number;
    available_quantity: number;
    min_stock?: number | null;
    max_stock?: number | null;
    location?: string | null;
    is_available: boolean;
    product?: Product;
    branch?: Branch;
}

export interface StockMovement {
    id: number;
    company_id: number;
    branch_id: number;
    product_id: number;
    type: string;
    quantity: number;
    reference_type?: string | null;
    reference_id?: number | null;
    notes?: string | null;
    created_at?: string;
}

export interface Customer {
    id: number;
    company_id: number;
    user_id: number | null;
    first_name: string;
    last_name: string;
    business_name?: string | null;
    document_type: string;
    document_number: string;
    email?: string | null;
    phone?: string | null;
    birth_date?: string | null;
    gender?: string | null;
    notes?: string | null;
    is_active: boolean;
    addresses?: Address[];
    created_at?: string;
    updated_at?: string;
}

export interface Address {
    id: number;
    company_id: number;
    customer_id: number | null;
    user_id: number | null;
    type: string;
    recipient_name: string;
    phone: string;
    country: string;
    state?: string | null;
    city: string;
    district?: string | null;
    address_line_1: string;
    address_line_2?: string | null;
    reference?: string | null;
    postal_code?: string | null;
    is_default: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface Cart {
    id: number;
    company_id: number;
    user_id: number | null;
    customer_id: number | null;
    branch_id: number | null;
    status: string;
    subtotal: string;
    tax_total: string;
    discount_total: string;
    total: string;
    coupon_id: number | null;
    items?: CartItem[];
    branch?: Branch | null;
    coupon?: Coupon | null;
    created_at?: string;
    updated_at?: string;
}

export interface CartItem {
    id: number;
    cart_id: number;
    product_id: number;
    quantity: number;
    unit_price: string;
    discount: string;
    tax: string;
    subtotal: string;
    total: string;
    product?: Product;
}

export interface Coupon {
    id: number;
    company_id: number;
    code: string;
    type: string;
    value: string;
    min_order_amount?: string | null;
    max_discount_amount?: string | null;
    usage_limit?: number | null;
    used_count: number;
    starts_at?: string | null;
    ends_at?: string | null;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface Order {
    id: number;
    company_id: number;
    user_id: number | null;
    customer_id: number | null;
    branch_id: number;
    order_number: string;
    status: string;
    payment_status: string;
    fulfillment_status: string;
    currency: string;
    subtotal: string;
    tax_total: string;
    discount_total: string;
    shipping_cost: string;
    total: string;
    notes?: string | null;
    receipt_type?: string | null;
    ordered_at: string;
    paid_at?: string | null;
    cancelled_at?: string | null;
    customer?: Customer | null;
    branch?: Branch;
    order_items?: OrderItem[];
    payments?: Payment[];
    sales_note?: SalesNote | null;
    electronic_documents?: ElectronicDocument[];
    shipment_guides?: ShipmentGuide[];
    created_at?: string;
    updated_at?: string;
}

export interface SalesNoteItem {
    id: number;
    order_item_id?: number | null;
    product_id?: number | null;
    sku?: string | null;
    description: string;
    quantity: number;
    unit_price: string;
    discount: string;
    tax: string;
    subtotal: string;
    total: string;
}

export interface SalesNote {
    id: number;
    company_id: number;
    branch_id: number;
    order_id: number;
    customer_id?: number | null;
    series: string;
    correlative: number;
    full_number: string;
    status: string;
    issue_date?: string | null;
    currency: string;
    customer_name?: string | null;
    customer_document_type?: string | null;
    customer_document_number?: string | null;
    subtotal: string;
    tax_total: string;
    discount_total: string;
    total: string;
    pdf_path?: string | null;
    items?: SalesNoteItem[];
}

export interface ElectronicDocumentItem {
    id: number;
    order_item_id?: number | null;
    product_id?: number | null;
    sku?: string | null;
    description: string;
    sunat_product_code?: string | null;
    unit_code: string;
    quantity: number;
    unit_value: string;
    unit_price: string;
    discount: string;
    tax_base: string;
    igv_percent: string;
    igv_amount: string;
    affectation_igv_code: string;
    line_subtotal: string;
    line_total: string;
}

export interface ElectronicDocument {
    id: number;
    company_id: number;
    branch_id: number;
    order_id: number;
    sales_note_id?: number | null;
    customer_id?: number | null;
    related_document_id?: number | null;
    document_type: string;
    series: string;
    correlative: number;
    full_number: string;
    currency: string;
    issue_date?: string | null;
    operation_type?: string | null;
    status: string;
    sunat_status?: string | null;
    sunat_ticket?: string | null;
    sunat_code?: string | null;
    sunat_description?: string | null;
    hash?: string | null;
    customer_name?: string | null;
    customer_document_type?: string | null;
    customer_document_number?: string | null;
    xml_signed_path?: string | null;
    cdr_zip_path?: string | null;
    pdf_path?: string | null;
    total_taxed: string;
    total_exonerated: string;
    total_unaffected: string;
    total_igv: string;
    total_discount: string;
    subtotal: string;
    total: string;
    error_message?: string | null;
    accepted_at?: string | null;
    items?: ElectronicDocumentItem[];
    related_document?: ElectronicDocument | null;
}

export interface ShipmentGuideItem {
    id: number;
    order_item_id?: number | null;
    product_id?: number | null;
    sku?: string | null;
    description: string;
    sunat_product_code?: string | null;
    unit_code: string;
    quantity: number;
}

export interface ShipmentGuide {
    id: number;
    company_id: number;
    branch_id: number;
    order_id: number;
    customer_id?: number | null;
    series: string;
    correlative: number;
    full_number: string;
    status: string;
    sunat_status?: string | null;
    sunat_ticket?: string | null;
    sunat_code?: string | null;
    sunat_description?: string | null;
    issue_date?: string | null;
    transfer_date?: string | null;
    transfer_reason_code: string;
    transfer_reason_description: string;
    transport_mode: string;
    gross_weight: string;
    weight_unit: string;
    package_count?: number | null;
    recipient_name: string;
    recipient_document_type?: string | null;
    recipient_document_number?: string | null;
    departure_ubigeo: string;
    departure_address: string;
    arrival_ubigeo: string;
    arrival_address: string;
    transportist_document_type?: string | null;
    transportist_document_number?: string | null;
    transportist_name?: string | null;
    transportist_mtc?: string | null;
    vehicle_plate?: string | null;
    driver_document_type?: string | null;
    driver_document_number?: string | null;
    xml_signed_path?: string | null;
    cdr_zip_path?: string | null;
    pdf_path?: string | null;
    error_message?: string | null;
    items?: ShipmentGuideItem[];
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number | null;
    product_name: string;
    product_sku: string;
    quantity: number;
    unit_price: string;
    discount: string;
    tax: string;
    subtotal: string;
    total: string;
}

export interface PaymentGateway {
    id: number;
    code: string;
    name: string;
    description?: string | null;
    is_active: boolean;
}

export interface CompanyPaymentGateway {
    id: number;
    company_id: number;
    payment_gateway_id: number;
    payment_gateway?: PaymentGateway | null;
    payment_gateway_code?: string | null;
    environment: string;
    public_key?: string | null;
    secret_key?: string | null;
    access_token?: string | null;
    api_key?: string | null;
    merchant_code?: string | null;
    hash_key?: string | null;
    webhook_secret?: string | null;
    webhook_url?: string | null;
    extra_config?: {
        integration_mode?: string | null;
        currency?: string | null;
        payment_methods?: string[];
        installments_enabled?: boolean;
        installments_max?: number | null;
        commerce_name?: string | null;
        success_url?: string | null;
        pending_url?: string | null;
        rsa_id?: string | null;
        rsa_public_key?: string | null;
        embed_checkout?: boolean;
        appearance?: {
            theme?: string | null;
            menu_type?: string | null;
            button_card_pay_text?: string | null;
            logo_url?: string | null;
            show_culqi_logo?: boolean;
            show_banner?: boolean;
            show_tool_bar_amount?: boolean;
            show_email?: boolean;
        } | null;
    } | null;
    provider_settings?: {
        integration_mode?: string | null;
        currency?: string | null;
        payment_methods?: string[];
        installments_enabled?: boolean;
        installments_max?: number | null;
        commerce_name?: string | null;
        success_url?: string | null;
        pending_url?: string | null;
        rsa_id?: string | null;
        rsa_public_key_configured?: boolean;
        embed_checkout?: boolean;
        appearance?: {
            theme?: string | null;
            menu_type?: string | null;
            button_card_pay_text?: string | null;
            logo_url?: string | null;
            show_culqi_logo?: boolean;
            show_banner?: boolean;
            show_tool_bar_amount?: boolean;
            show_email?: boolean;
        } | null;
    } | null;
    credentials_status?: {
        public_key?: boolean;
        secret_key?: boolean;
        access_token?: boolean;
        api_key?: boolean;
        merchant_code?: boolean;
        hash_key?: boolean;
        webhook_secret?: boolean;
    } | null;
    configured_credentials_count?: number;
    is_enabled: boolean;
    is_default: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface BranchPaymentGateway {
    id: number;
    branch_id: number;
    company_payment_gateway_id: number;
    payment_gateway?: PaymentGateway | null;
    company_payment_gateway?: CompanyPaymentGateway | null;
    is_enabled: boolean;
    is_default: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface PaymentIntent {
    id: number;
    company_id: number;
    branch_id?: number | null;
    order_id: number;
    payment_gateway_id: number;
    company_payment_gateway_id?: number | null;
    branch_payment_gateway_id?: number | null;
    provider_reference?: string | null;
    provider_payment_id?: string | null;
    provider_checkout_id?: string | null;
    payment_method?: string | null;
    currency: string;
    amount: string;
    status: string;
    provider_event?: string | null;
    provider_status?: string | null;
    decline_code?: string | null;
    merchant_message?: string | null;
    user_message?: string | null;
    idempotency_key?: string | null;
    expires_at?: string | null;
    paid_at?: string | null;
    failed_at?: string | null;
    cancelled_at?: string | null;
    last_webhook_at?: string | null;
    request_payload?: Record<string, unknown> | null;
    response_payload?: Record<string, unknown> | null;
    created_at?: string;
    updated_at?: string;
    order?: Order | null;
    payment_gateway?: PaymentGateway | null;
}

export interface PaymentWebhook {
    id: number;
    payment_gateway_id: number;
    provider_event: string;
    provider_reference?: string | null;
    status: string;
    processed_at?: string | null;
    error_message?: string | null;
    created_at?: string;
    payment_gateway?: PaymentGateway | null;
    payload?: Record<string, unknown> | null;
    headers?: Record<string, string | string[]> | null;
}

export interface Payment {
    id: number;
    company_id: number;
    order_id: number;
    payment_intent_id?: number | null;
    payment_gateway_id?: number | null;
    amount: string;
    method: string;
    status: string;
    reference?: string | null;
    transaction_id?: string | null;
    paid_at?: string | null;
    notes?: string | null;
    created_at?: string;
    updated_at?: string;
    order?: Order | null;
    payment_gateway?: PaymentGateway | null;
    payment_intent?: PaymentIntent | null;
}

export interface Refund {
    id: number;
    payment_id: number;
    amount: string;
    status: string;
    provider_reference?: string | null;
    created_at?: string;
}

export interface ActivityLog {
    id: number;
    company_id: number;
    user_id: number | null;
    module: string;
    action: string;
    record_type?: string | null;
    record_id?: number | null;
    old_values?: Record<string, unknown> | null;
    new_values?: Record<string, unknown> | null;
    ip_address?: string | null;
    user_agent?: string | null;
    created_at?: string;
}

export interface DashboardSummary {
    filters: {
        from_date: string;
        to_date: string;
        branch_id: number | null;
    };
    overview: {
        total_sales: number;
        total_orders: number;
        average_ticket: number;
        total_customers: number;
        total_products: number;
        low_stock_products_count: number;
        pending_orders_count: number;
        paid_orders_count: number;
    };
    alerts: {
        type: 'warning' | 'info' | 'success';
        title: string;
        message: string;
        href: string;
    }[];
    sales_chart: { date: string; total_orders: number; total_sales: number }[];
    sales_breakdown: {
        payment_status: { payment_status?: string; total_orders: number; total_sales: number }[];
        order_status: { status?: string; total_orders: number; total_sales: number }[];
    };
    sales_by_branch: { branch_id: number; branch_name: string; total_orders: number; total_sales: number; average_ticket: number }[];
    top_products: { product_id: number; product_name: string; product_sku?: string | null; total_quantity_sold: number; total_revenue: number }[];
    recent_orders: Order[];
}
