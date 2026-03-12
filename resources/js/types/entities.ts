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
    address?: string | null;
    phone?: string | null;
    email?: string | null;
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
    sort_order?: number;
    is_active: boolean;
    parent?: Category | null;
    children?: Category[];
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
    price: string;
    sale_price?: string | null;
    cost_price?: string | null;
    tax_rate?: string | null;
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
    path: string;
    url?: string;
    sort_order?: number;
    is_primary: boolean;
}

export interface ProductStock {
    id: number;
    company_id: number;
    branch_id: number;
    product_id: number;
    quantity: number;
    reserved_stock: number;
    min_stock?: number | null;
    max_stock?: number | null;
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
    ordered_at: string;
    paid_at?: string | null;
    cancelled_at?: string | null;
    customer?: Customer | null;
    branch?: Branch;
    order_items?: OrderItem[];
    payments?: Payment[];
    created_at?: string;
    updated_at?: string;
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
    environment: string;
    public_key?: string | null;
    webhook_url?: string | null;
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
    idempotency_key?: string | null;
    expires_at?: string | null;
    paid_at?: string | null;
    failed_at?: string | null;
    cancelled_at?: string | null;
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
    total_sales: number;
    total_orders: number;
    total_customers: number;
    total_products: number;
    low_stock_products_count: number;
    pending_orders_count: number;
    paid_orders_count: number;
    sales_by_branch: { branch_id: number; branch_name: string; total_orders: number; total_sales: number }[];
    top_products: { product_id: number; product_name: string; total_quantity_sold: number; total_revenue: number }[];
    recent_orders: Order[];
    sales_chart_data: Record<string, number>;
}
