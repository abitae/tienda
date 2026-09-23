import { apiDelete, apiGet, apiPost, apiPut, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type {
    StorefrontBanner,
    StorefrontCategoryFloor,
    StorefrontFeatureGroup,
    StorefrontSetting,
} from '@/types/entities';

export interface StorefrontBannerFormData {
    company_id?: number;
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
    is_active?: boolean;
    starts_at?: string | null;
    ends_at?: string | null;
    sort_order?: number;
}

export interface StorefrontCategoryFloorFormData {
    company_id?: number;
    category_id: number;
    banner_id?: number | null;
    title_override?: string | null;
    product_source?: string;
    product_limit?: number;
    is_active?: boolean;
    sort_order?: number;
}

export interface StorefrontFeatureGroupFormData {
    company_id?: number;
    section_key: string;
    group_type?: string;
    title?: string | null;
    subtitle?: string | null;
    icon?: string | null;
    is_active?: boolean;
    sort_order?: number;
    items?: Array<{
        title: string;
        subtitle?: string | null;
        description?: string | null;
        icon?: string | null;
        url?: string | null;
        badge?: string | null;
        is_active?: boolean;
        sort_order?: number;
    }>;
}

export interface StorefrontSettingFormData {
    company_id?: number;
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
    topbar_links?: Array<{ label: string; url: string }>;
    store_policies?: Array<{ label: string; value: string }>;
    social_links?: Array<{ label: string; url: string }>;
    payment_badges?: Array<{ label: string }>;
    home_featured_cards?: Array<{ title: string; eyebrow?: string | null; description?: string | null; cta_label?: string | null; cta_url?: string | null; product_source?: string | null }>;
    newsletter_title?: string | null;
    newsletter_description?: string | null;
    footer_legal?: string | null;
}

export async function fetchStorefrontBanners(params?: { page?: number; per_page?: number }): Promise<PaginatedResponse<StorefrontBanner>> {
    const res = await apiGet<PaginatedResponse<StorefrontBanner> | StorefrontBanner[]>('/storefront-banners', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar banners');
}

export async function fetchStorefrontBanner(id: number): Promise<StorefrontBanner> {
    const res = await apiGet<StorefrontBanner>(`/storefront-banners/${id}`);

    return requireData(res, 'Banner no encontrado');
}

export async function createStorefrontBanner(payload: StorefrontBannerFormData): Promise<StorefrontBanner> {
    const res = await apiPost<StorefrontBanner>('/storefront-banners', payload);

    return requireData(res, 'Error al crear banner');
}

export async function updateStorefrontBanner(id: number, payload: Partial<StorefrontBannerFormData>): Promise<StorefrontBanner> {
    const res = await apiPut<StorefrontBanner>(`/storefront-banners/${id}`, payload);

    return requireData(res, 'Error al actualizar banner');
}

export async function deleteStorefrontBanner(id: number): Promise<void> {
    const res = await apiDelete<true>(`/storefront-banners/${id}`);
    requireData(res, 'Error al eliminar banner');
}

export async function fetchStorefrontCategoryFloors(params?: { page?: number; per_page?: number }): Promise<PaginatedResponse<StorefrontCategoryFloor>> {
    const res = await apiGet<PaginatedResponse<StorefrontCategoryFloor> | StorefrontCategoryFloor[]>('/storefront-category-floors', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar floors');
}

export async function fetchStorefrontCategoryFloor(id: number): Promise<StorefrontCategoryFloor> {
    const res = await apiGet<StorefrontCategoryFloor>(`/storefront-category-floors/${id}`);

    return requireData(res, 'Floor no encontrado');
}

export async function createStorefrontCategoryFloor(payload: StorefrontCategoryFloorFormData): Promise<StorefrontCategoryFloor> {
    const res = await apiPost<StorefrontCategoryFloor>('/storefront-category-floors', payload);

    return requireData(res, 'Error al crear floor');
}

export async function updateStorefrontCategoryFloor(id: number, payload: Partial<StorefrontCategoryFloorFormData>): Promise<StorefrontCategoryFloor> {
    const res = await apiPut<StorefrontCategoryFloor>(`/storefront-category-floors/${id}`, payload);

    return requireData(res, 'Error al actualizar floor');
}

export async function deleteStorefrontCategoryFloor(id: number): Promise<void> {
    const res = await apiDelete<true>(`/storefront-category-floors/${id}`);
    requireData(res, 'Error al eliminar floor');
}

export async function fetchStorefrontFeatureGroups(params?: { page?: number; per_page?: number; group_type?: string }): Promise<PaginatedResponse<StorefrontFeatureGroup>> {
    const res = await apiGet<PaginatedResponse<StorefrontFeatureGroup> | StorefrontFeatureGroup[]>('/storefront-feature-groups', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar bloques');
}

export async function fetchStorefrontFeatureGroup(id: number): Promise<StorefrontFeatureGroup> {
    const res = await apiGet<StorefrontFeatureGroup>(`/storefront-feature-groups/${id}`);

    return requireData(res, 'Bloque no encontrado');
}

export async function createStorefrontFeatureGroup(payload: StorefrontFeatureGroupFormData): Promise<StorefrontFeatureGroup> {
    const res = await apiPost<StorefrontFeatureGroup>('/storefront-feature-groups', payload);

    return requireData(res, 'Error al crear bloque');
}

export async function updateStorefrontFeatureGroup(id: number, payload: Partial<StorefrontFeatureGroupFormData>): Promise<StorefrontFeatureGroup> {
    const res = await apiPut<StorefrontFeatureGroup>(`/storefront-feature-groups/${id}`, payload);

    return requireData(res, 'Error al actualizar bloque');
}

export async function deleteStorefrontFeatureGroup(id: number): Promise<void> {
    const res = await apiDelete<true>(`/storefront-feature-groups/${id}`);
    requireData(res, 'Error al eliminar bloque');
}

export async function fetchStorefrontFooterColumns(params?: { page?: number; per_page?: number }): Promise<PaginatedResponse<StorefrontFeatureGroup>> {
    const res = await apiGet<PaginatedResponse<StorefrontFeatureGroup> | StorefrontFeatureGroup[]>('/storefront-footer-columns', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar columnas del footer');
}

export async function fetchStorefrontFooterColumn(id: number): Promise<StorefrontFeatureGroup> {
    const res = await apiGet<StorefrontFeatureGroup>(`/storefront-footer-columns/${id}`);

    return requireData(res, 'Columna no encontrada');
}

export async function createStorefrontFooterColumn(payload: StorefrontFeatureGroupFormData): Promise<StorefrontFeatureGroup> {
    const res = await apiPost<StorefrontFeatureGroup>('/storefront-footer-columns', payload);

    return requireData(res, 'Error al crear columna');
}

export async function updateStorefrontFooterColumn(id: number, payload: Partial<StorefrontFeatureGroupFormData>): Promise<StorefrontFeatureGroup> {
    const res = await apiPut<StorefrontFeatureGroup>(`/storefront-footer-columns/${id}`, payload);

    return requireData(res, 'Error al actualizar columna');
}

export async function deleteStorefrontFooterColumn(id: number): Promise<void> {
    const res = await apiDelete<true>(`/storefront-footer-columns/${id}`);
    requireData(res, 'Error al eliminar columna');
}

export async function fetchStorefrontSettings(): Promise<StorefrontSetting> {
    const res = await apiGet<StorefrontSetting>('/storefront-settings');

    return requireData(res, 'Configuracion no encontrada');
}

export async function updateStorefrontSettings(payload: StorefrontSettingFormData): Promise<StorefrontSetting> {
    const res = await apiPut<StorefrontSetting>('/storefront-settings', payload);

    return requireData(res, 'Error al actualizar configuracion');
}
