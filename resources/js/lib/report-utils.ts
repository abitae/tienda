export function formatCurrency(value: number | string, currency = 'PEN'): string {
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency,
    }).format(Number(value));
}

export function formatDate(value?: string | null): string {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function startOfMonthDate(): string {
    const now = new Date();
    const month = `${now.getMonth() + 1}`.padStart(2, '0');

    return `${now.getFullYear()}-${month}-01`;
}

export function todayDate(): string {
    const now = new Date();
    const month = `${now.getMonth() + 1}`.padStart(2, '0');
    const day = `${now.getDate()}`.padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
}
