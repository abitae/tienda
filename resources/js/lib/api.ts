import axios from 'axios';
import type {AxiosError} from 'axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api';

const API_BASE = '/api/v1';

const storageKey = 'tienda_api_token';
type QueryPrimitive = string | number | boolean | null | undefined;

const defaultMeta = {
    current_page: 1,
    from: null,
    last_page: 1,
    path: '',
    per_page: 15,
    to: null,
    total: 0,
    links: [] as { url: string | null; label: string; active: boolean }[],
};
const defaultLinks = {
    first: '',
    last: '',
    prev: null as string | null,
    next: null as string | null,
};

export function getStoredToken(): string | null {
    return window.localStorage.getItem(storageKey);
}

export function setStoredToken(token: string | null): void {
    if (token) {
        window.localStorage.setItem(storageKey, token);
    } else {
        window.localStorage.removeItem(storageKey);
    }
}

export const api = axios.create({
    baseURL: API_BASE,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
    withCredentials: false,
});

api.interceptors.request.use((config) => {
    const token = getStoredToken();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

let onUnauthorized: (() => void) | null = null;

export function setApiOnUnauthorized(handler: () => void): void {
    onUnauthorized = handler;
}

api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiResponse>) => {
        if (error.response?.status === 401) {
            setStoredToken(null);

            if (onUnauthorized) {
                onUnauthorized();
            } else {
                window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    }
);

/** Typed GET for API envelope */
export async function apiGet<T>(url: string, params?: Record<string, string | number | boolean | undefined>): Promise<ApiResponse<T>> {
    const { data } = await api.get<ApiResponse<T>>(url, { params });

    return data;
}

/** Typed POST */
export async function apiPost<T>(url: string, body?: unknown): Promise<ApiResponse<T>> {
    const { data } = await api.post<ApiResponse<T>>(url, body);

    return data;
}

export async function apiPostForm<T>(url: string, body: FormData): Promise<ApiResponse<T>> {
    const { data } = await api.post<ApiResponse<T>>(url, body, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return data;
}

/** Typed PUT */
export async function apiPut<T>(url: string, body?: unknown): Promise<ApiResponse<T>> {
    const { data } = await api.put<ApiResponse<T>>(url, body);

    return data;
}

/** Typed PATCH */
export async function apiPatch<T>(url: string, body?: unknown): Promise<ApiResponse<T>> {
    const { data } = await api.patch<ApiResponse<T>>(url, body);

    return data;
}

/** Typed DELETE */
export async function apiDelete<T = null>(url: string): Promise<ApiResponse<T>> {
    const { data } = await api.delete<ApiResponse<T>>(url);

    return data;
}

/** Build query string from a record (skip undefined/null) */
export function buildQuery(params: Record<string, QueryPrimitive>): string {
    const search = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') {
            search.set(key, String(value));
        }
    }

    const q = search.toString();

    return q ? `?${q}` : '';
}

export function sanitizeParams(params?: object): Record<string, string | number | boolean | undefined> | undefined {
    if (!params) {
        return undefined;
    }

    const sanitized: Record<string, string | number | boolean | undefined> = {};

    for (const [key, value] of Object.entries(params)) {
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' || value === undefined) {
            sanitized[key] = value;
        }
    }

    return sanitized;
}

export function requireData<T>(response: ApiResponse<T>, fallbackMessage: string): T {
    if (!response.success || response.data == null) {
        throw new Error(response.message || fallbackMessage);
    }

    return response.data;
}

export function normalizePaginated<T>(response: ApiResponse<PaginatedResponse<T> | T[]>, fallbackMessage: string): PaginatedResponse<T> {
    const raw = requireData(response, fallbackMessage);

    if (Array.isArray(raw)) {
        return {
            data: raw,
            meta: defaultMeta,
            links: defaultLinks,
        };
    }

    return {
        data: Array.isArray(raw.data) ? raw.data : [],
        meta: raw.meta ?? defaultMeta,
        links: raw.links ?? defaultLinks,
    };
}
