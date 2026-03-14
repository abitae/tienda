import { router } from '@inertiajs/react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getStoredToken, setApiOnUnauthorized } from '@/lib/api';
import { fetchMe, fetchSessionToken, logoutApi } from '@/services/auth.service';
import type { AuthUser } from '@/types/entities';

type AuthContextValue = {
    user: AuthUser | null;
    setUser: (u: AuthUser | null) => void;
    loading: boolean;
    logout: () => Promise<void>;
    isSuperAdmin: boolean;
    companyId: number | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
    children,
    initialUser = null,
}: {
    children: React.ReactNode;
    initialUser?: AuthUser | null;
}) {
    const [user, setUser] = useState<AuthUser | null>(initialUser ?? null);
    const [loading, setLoading] = useState(true);
    const sessionTokenFetched = useRef(false);

    const logout = useCallback(async () => {
        await logoutApi();
        setUser(null);
        router.visit('/login');
    }, []);

    useEffect(() => {
        setApiOnUnauthorized(() => {
            setUser(null);
            router.visit('/login');
        });
    }, []);

    useEffect(() => {
        let cancelled = false;
        const token = getStoredToken();

        const setLoadingFalse = () => {
            if (!cancelled) {
setLoading(false);
}
        };

        if (token && !user) {
            fetchMe()
                .then((me) => {
                    if (!cancelled) {
setUser(me ?? null);
}
                })
                .catch(() => {})
                .finally(setLoadingFalse);
        } else if (user && !token && !sessionTokenFetched.current) {
            sessionTokenFetched.current = true;
            fetchSessionToken()
                .then((session) => {
                    if (!cancelled && session?.user) {
setUser(session.user);
}
                })
                .catch(() => {})
                .finally(setLoadingFalse);
        } else {
            setLoading(false);
        }

        return () => {
            cancelled = true;
        };
        // Run once on mount; user is initialUser from props
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            setUser,
            loading,
            logout,
            isSuperAdmin: user?.roles?.includes('superadmin') ?? false,
            companyId: user?.company_id ?? null,
        }),
        [user, loading, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);

    if (!ctx) {
        throw new Error('useAuth must be used within AuthProvider');
    }

    return ctx;
}

export function useAuthOptional(): AuthContextValue | null {
    return useContext(AuthContext);
}
