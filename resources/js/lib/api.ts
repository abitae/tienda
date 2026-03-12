import axios, { type AxiosError } from 'axios';
import type { ApiResponse } from '@/types/api';

const API_BASE = '/api/v1';

const storageKey = 'tienda_api_token';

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
export function buildQuery(params: Record<string, string | number | boolean | undefined | null>): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') {
            search.set(key, String(value));
        }
    }
    const q = search.toString();
    return q ? `?${q}` : '';
}
