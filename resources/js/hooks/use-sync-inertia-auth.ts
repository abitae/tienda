import { usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { useAuthOptional } from '@/contexts/AuthContext';
import { fetchSessionToken } from '@/services/auth.service';
import type { AuthUser } from '@/types/entities';

/** Call this in the app layout when using Fortify auth so the API gets a token. */
export function useSyncInertiaAuth(): void {
    const { props } = usePage<{ auth?: { user?: AuthUser } }>();
    const authContext = useAuthOptional();
    const synced = useRef(false);

    useEffect(() => {
        const authUser = props.auth?.user;

        if (!authUser || !authContext || synced.current) {
return;
}

        authContext.setUser(authUser);
        synced.current = true;
        fetchSessionToken().then((session) => {
            if (session?.user) {
                authContext.setUser(session.user);
            }
        });
    }, [props.auth?.user, authContext]);
}
