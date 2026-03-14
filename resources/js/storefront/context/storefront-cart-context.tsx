import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import {
    addStorefrontCartItem,
    clearStorefrontCart,
    fetchStorefrontCart,
    removeStorefrontCartItem,
    updateStorefrontCartItem,
} from '@/storefront/services/storefront-cart.service';
import type { StorefrontCartState, StorefrontProduct } from '@/storefront/types';

type StorefrontCartContextValue = {
    cart: StorefrontCartState | null;
    items: StorefrontCartState['items'];
    loading: boolean;
    itemCount: number;
    subtotal: number;
    total: number;
    branchId: number | null;
    setBranchId: (branchId: number | null) => void;
    refreshCart: () => Promise<void>;
    addItem: (product: StorefrontProduct, quantity?: number) => Promise<void>;
    updateQuantity: (cartItemId: number, quantity: number) => Promise<void>;
    removeItem: (cartItemId: number) => Promise<void>;
    clearCart: () => Promise<void>;
};

const BRANCH_STORAGE_KEY = 'storefront-branch-id';
const StorefrontCartContext = createContext<StorefrontCartContextValue | null>(null);

export function StorefrontCartProvider({ children }: PropsWithChildren) {
    const [cart, setCart] = useState<StorefrontCartState | null>(null);
    const [loading, setLoading] = useState(true);
    const [branchId, setBranchIdState] = useState<number | null>(() => {
        if (typeof window === 'undefined') {
            return null;
        }

        const raw = window.localStorage.getItem(BRANCH_STORAGE_KEY);

        return raw && !Number.isNaN(Number(raw)) ? Number(raw) : null;
    });

    const refreshCart = useCallback(async () => {
        setLoading(true);

        try {
            const currentCart = await fetchStorefrontCart(branchId);
            setCart(currentCart);

            if (currentCart.branch_id) {
                setBranchIdState(currentCart.branch_id);
            }
        } finally {
            setLoading(false);
        }
    }, [branchId]);

    useEffect(() => {
        void refreshCart();
    }, [refreshCart]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        if (branchId === null) {
            window.localStorage.removeItem(BRANCH_STORAGE_KEY);

            return;
        }

        window.localStorage.setItem(BRANCH_STORAGE_KEY, String(branchId));
    }, [branchId]);

    const value = useMemo<StorefrontCartContextValue>(() => {
        const items = cart?.items ?? [];
        const itemCount = items.reduce((total, item) => total + item.quantity, 0);

        return {
            cart,
            items,
            loading,
            itemCount,
            subtotal: cart?.subtotal ?? 0,
            total: cart?.total ?? 0,
            branchId,
            setBranchId(nextBranchId) {
                setBranchIdState(nextBranchId);
            },
            async refreshCart() {
                await refreshCart();
            },
            async addItem(product, quantity = 1) {
                const nextCart = await addStorefrontCartItem(product.id, quantity, branchId);
                setCart(nextCart);
            },
            async updateQuantity(cartItemId, quantity) {
                const nextCart = await updateStorefrontCartItem(cartItemId, quantity);
                setCart(nextCart);
            },
            async removeItem(cartItemId) {
                const nextCart = await removeStorefrontCartItem(cartItemId);
                setCart(nextCart);
            },
            async clearCart() {
                const nextCart = await clearStorefrontCart();
                setCart(nextCart);
            },
        };
    }, [branchId, cart, loading, refreshCart]);

    return (
        <StorefrontCartContext.Provider value={value}>
            {children}
        </StorefrontCartContext.Provider>
    );
}

export function useStorefrontCart() {
    const context = useContext(StorefrontCartContext);

    if (!context) {
        throw new Error('useStorefrontCart must be used within StorefrontCartProvider');
    }

    return context;
}
