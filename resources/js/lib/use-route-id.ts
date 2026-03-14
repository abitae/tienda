/** Obtiene el id numérico de la ruta actual (ej: /companies/5/edit -> 5; segmentos: companies=0, 5=1, edit=2) */
export function useRouteId(position = 1): number {
    if (typeof window === 'undefined') {
return 0;
}

    const parts = window.location.pathname.split('/').filter(Boolean);
    const id = Number(parts[position]);

    return Number.isNaN(id) ? 0 : id;
}
