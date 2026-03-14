import { apiGet, apiPost, getStoredToken, setStoredToken } from '@/lib/api';
import type { ApiResponse } from '@/types/api';
import type { AuthUser } from '@/types/entities';

const AUTH_BASE = '/auth';

export interface LoginPayload {
    email: string;
    password: string;
}

export interface LoginResult {
    token: string;
    token_type: string;
    user: AuthUser;
}

/** Login via API (store token and return user) */
export async function loginApi(payload: LoginPayload): Promise<LoginResult> {
    const res = await apiPost<LoginResult>(`${AUTH_BASE}/login`, payload);

    if (!res.success || !res.data) {
        throw new Error(res.message || 'Login failed');
    }

    const data = res.data as LoginResult;
    setStoredToken(data.token);

    return data;
}

/** Logout: revoke token on server and clear local token */
export async function logoutApi(): Promise<void> {
    try {
        await apiPost(`${AUTH_BASE}/logout`);
    } finally {
        setStoredToken(null);
    }
}

/** Get current user from API (requires token) */
export async function fetchMe(): Promise<AuthUser | null> {
    const token = getStoredToken();

    if (!token) {
return null;
}

    const res = await apiGet<AuthUser>(`${AUTH_BASE}/me`);

    if (!res.success || !res.data) {
return null;
}

    return res.data as AuthUser;
}

/** Fetch session token for current web (Fortify) user. Call with credentials. */
export async function fetchSessionToken(): Promise<{ token: string; user: AuthUser } | null> {
    const response = await fetch('/auth/session-token', {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
    });
    const json = (await response.json()) as ApiResponse<{ token: string; token_type: string; user: AuthUser }>;

    if (!json.success || !json.data) {
return null;
}

    const { token, user } = json.data;
    setStoredToken(token);

    return { token, user };
}
