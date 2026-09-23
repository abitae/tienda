export const STOREFRONT_BANNER_SECTIONS = [
    { value: 'hero_main', label: 'Hero principal (carrusel)' },
    { value: 'hero_secondary_left', label: 'Banner mid izquierdo' },
    { value: 'hero_secondary_right', label: 'Banner mid producto' },
    { value: 'hero_side_promo', label: 'Promo lateral hero' },
    { value: 'promo_primary', label: 'Campaña ancha' },
    { value: 'promo_secondary', label: 'Campaña secundaria' },
    { value: 'promo_rail_1', label: 'Rail promo 1' },
    { value: 'promo_rail_2', label: 'Rail promo 2' },
    { value: 'promo_rail_3', label: 'Rail promo 3' },
    { value: 'promo_rail_4', label: 'Rail promo 4' },
    { value: 'floor_banner', label: 'Banner de floor (generico)' },
    { value: 'floor_motos_banner', label: 'Floor: Motos' },
    { value: 'floor_repuestos_banner', label: 'Floor: Repuestos' },
    { value: 'floor_accesorios_banner', label: 'Floor: Accesorios' },
] as const;

export function storefrontBannerSectionLabel(sectionKey: string): string {
    const match = STOREFRONT_BANNER_SECTIONS.find((item) => item.value === sectionKey);

    return match?.label ?? sectionKey;
}
