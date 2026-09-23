import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export function usePrefersReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => setReduced(media.matches);
        sync();
        media.addEventListener('change', sync);
        return () => media.removeEventListener('change', sync);
    }, []);

    return reduced;
}

export function useScrolled(threshold = 12): boolean {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > threshold);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [threshold]);

    return scrolled;
}

export function useCartBump(itemCount: number): boolean {
    const [bump, setBump] = useState(false);
    const previous = useRef(itemCount);

    useEffect(() => {
        if (itemCount !== previous.current) {
            previous.current = itemCount;
            setBump(true);
            const timer = window.setTimeout(() => setBump(false), 450);
            return () => window.clearTimeout(timer);
        }
    }, [itemCount]);

    return bump;
}

type RevealProps = {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
    as?: 'div' | 'section' | 'article' | 'li';
    delay?: number;
};

export function Reveal({ children, className = '', style, as = 'div', delay = 0 }: RevealProps) {
    const ref = useRef<HTMLElement | null>(null);
    const reduced = usePrefersReducedMotion();
    const [visible, setVisible] = useState(reduced);

    useEffect(() => {
        if (reduced) {
            setVisible(true);
            return;
        }

        const node = ref.current;
        if (!node) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [reduced]);

    const Tag = as;

    return (
        <Tag
            ref={ref as never}
            className={`sf-reveal ${visible ? 'is-visible' : ''} ${className}`}
            style={{ ...style, transitionDelay: visible ? `${delay}ms` : undefined }}
        >
            {children}
        </Tag>
    );
}

export function Stagger({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <div className={`sf-stagger ${className}`}>{children}</div>;
}

export function ScrollToTopButton({ dark = false }: { dark?: boolean }) {
    const scrolled = useScrolled(480);

    return (
        <button
            type="button"
            aria-label="Volver arriba"
            className={`sf-scroll-top sf-focus-ring rounded-full border px-3 py-2 text-xs font-semibold shadow-lg ${scrolled ? 'is-visible' : ''}`}
            style={{
                background: dark ? 'rgba(15,23,42,0.92)' : '#fff',
                color: dark ? '#f8fafc' : '#0f172a',
                borderColor: dark ? 'rgba(148,163,184,0.35)' : '#e2e8f0',
            }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
            Arriba
        </button>
    );
}
