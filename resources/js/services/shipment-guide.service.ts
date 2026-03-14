import { apiGet, apiPost, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { ShipmentGuide } from '@/types/entities';

export interface ShipmentGuideListParams {
    page?: number;
    per_page?: number;
    order_id?: number;
    status?: string;
}

export interface ShipmentGuidePayload {
    arrival_address: string;
    arrival_ubigeo?: string;
    departure_address?: string;
    departure_ubigeo?: string;
    transfer_date?: string;
    transfer_reason_code?: string;
    transfer_reason_description?: string;
    transport_mode?: string;
    gross_weight?: number;
    weight_unit?: string;
    package_count?: number;
    transportist_document_type?: string;
    transportist_document_number?: string;
    transportist_name?: string;
    transportist_mtc?: string;
    vehicle_plate?: string;
    driver_document_type?: string;
    driver_document_number?: string;
    issue_now?: boolean;
}

export async function fetchShipmentGuides(params?: ShipmentGuideListParams): Promise<PaginatedResponse<ShipmentGuide>> {
    const res = await apiGet<PaginatedResponse<ShipmentGuide> | ShipmentGuide[]>('/shipment-guides', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar guias');
}

export async function fetchShipmentGuide(id: number): Promise<ShipmentGuide> {
    const res = await apiGet<ShipmentGuide>(`/shipment-guides/${id}`);

    return requireData(res, 'Guia no encontrada');
}

export async function createShipmentGuide(orderId: number, payload: ShipmentGuidePayload): Promise<ShipmentGuide> {
    const res = await apiPost<ShipmentGuide>(`/orders/${orderId}/shipment-guides`, payload);

    return requireData(res, 'Error al emitir guia');
}

export async function retryShipmentGuide(id: number): Promise<ShipmentGuide> {
    const res = await apiPost<ShipmentGuide>(`/shipment-guides/${id}/retry`, {});

    return requireData(res, 'Error al reencolar guia');
}
