import { apiGet, apiPost, normalizePaginated, requireData, sanitizeParams } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { ElectronicDocument } from '@/types/entities';

export interface ElectronicDocumentListParams {
    page?: number;
    per_page?: number;
    order_id?: number;
    document_type?: string;
    status?: string;
    sunat_status?: string;
}

export async function fetchElectronicDocuments(params?: ElectronicDocumentListParams): Promise<PaginatedResponse<ElectronicDocument>> {
    const res = await apiGet<PaginatedResponse<ElectronicDocument> | ElectronicDocument[]>('/electronic-documents', sanitizeParams(params));

    return normalizePaginated(res, 'Error al cargar comprobantes');
}

export async function fetchElectronicDocument(id: number): Promise<ElectronicDocument> {
    const res = await apiGet<ElectronicDocument>(`/electronic-documents/${id}`);

    return requireData(res, 'Comprobante no encontrado');
}

export async function retryElectronicDocument(id: number): Promise<ElectronicDocument> {
    const res = await apiPost<ElectronicDocument>(`/electronic-documents/${id}/retry`, {});

    return requireData(res, 'Error al reencolar comprobante');
}

export async function createCreditNote(id: number): Promise<ElectronicDocument> {
    const res = await apiPost<ElectronicDocument>(`/electronic-documents/${id}/credit-note`, {});

    return requireData(res, 'Error al generar nota de credito');
}
