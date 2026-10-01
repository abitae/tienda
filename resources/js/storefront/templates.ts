export const STOREFRONT_TEMPLATES = [
    {
        key: 'megastore',
        name: 'Megastore',
        description: 'Retail comercial con topbar, buscador amplio, categorias laterales y home de conversion.',
        useCase: 'Tiendas multi-categoria y electrodomesticos',
        preview: { bg: '#ffffff', accent: '#dc2626', text: '#0f172a' },
    },
    {
        key: 'atelier',
        name: 'Atelier',
        description: 'Lookbook editorial con tipografia expresiva, galeria grande y navegacion centrada.',
        useCase: 'Moda, belleza y colecciones de temporada',
        preview: { bg: '#f4efe6', accent: '#1c1917', text: '#1c1917' },
    },
    {
        key: 'mercado',
        name: 'Mercado',
        description: 'Catalogo denso estilo marketplace con barra de busqueda dominante y filtros permanentes.',
        useCase: 'Marketplaces, ferias y alto volumen de SKUs',
        preview: { bg: '#f4f4f5', accent: '#facc15', text: '#09090b' },
    },
    {
        key: 'nordic',
        name: 'Nordic',
        description: 'Minimalismo escandinavo: mucho aire, tipografia limpia y grillas calmadas.',
        useCase: 'Hogar, diseno y lifestyle',
        preview: { bg: '#f7f8f5', accent: '#2f6f5e', text: '#1f2933' },
    },
    {
        key: 'noir',
        name: 'Noir',
        description: 'Lujo oscuro con acentos metalicos, hero cinematografico y ficha premium.',
        useCase: 'Joyeria, moda premium y fragancias',
        preview: { bg: '#0b0b0d', accent: '#d4af37', text: '#f5f5f4' },
    },
    {
        key: 'bazaar',
        name: 'Bazaar',
        description: 'Retail vibrante con franjas de ofertas, categorias visuales y cards de precio fuertes.',
        useCase: 'Ofertas, retail popular y campanas flash',
        preview: { bg: '#fff7ed', accent: '#ea580c', text: '#1e1b4b' },
    },
    {
        key: 'studio',
        name: 'Studio',
        description: 'Tienda creativa con mosaicos, tipografia display y bloques de marca.',
        useCase: 'Arte, diseno, papeleria y marcas indie',
        preview: { bg: '#f8fafc', accent: '#0ea5e9', text: '#0f172a' },
    },
    {
        key: 'fresh',
        name: 'Fresh',
        description: 'Vitrina de floreria: barra roja, logo centrado, grilla de arreglos y pie oscuro.',
        useCase: 'Flores, regalos y entrega el mismo dia',
        preview: { bg: '#f9fafb', accent: '#ef4444', text: '#111111' },
    },
    {
        key: 'pulse',
        name: 'Pulse',
        description: 'Tech store con header glass, specs destacadas y grilla de productos densa.',
        useCase: 'Electronica, gaming y gadgets',
        preview: { bg: '#020617', accent: '#22d3ee', text: '#e2e8f0' },
    },
    {
        key: 'heritage',
        name: 'Heritage',
        description: 'Boutique artesanal con marqueteria tipografica, historias de marca y vitrina cuidada.',
        useCase: 'Artesania, cafe, vinos y productos locales',
        preview: { bg: '#faf6f0', accent: '#9a3412', text: '#292524' },
    },
] as const;

export type StorefrontTemplateKey = (typeof STOREFRONT_TEMPLATES)[number]['key'];

export function resolveStorefrontTemplate(key?: string | null): StorefrontTemplateKey {
    return STOREFRONT_TEMPLATES.some((template) => template.key === key) ? (key as StorefrontTemplateKey) : 'megastore';
}
