/** Standard API response envelope */
export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data: T;
    errors: Record<string, string[]> | never[];
}

/** Laravel paginator meta */
export interface PaginationMeta {
    current_page: number;
    from: number | null;
    last_page: number;
    path: string;
    per_page: number;
    to: number | null;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

/** Paginated API response (data is array + meta + links) */
export interface PaginatedResponse<T> {
    data: T[];
    meta: PaginationMeta;
    links: { first: string; last: string; prev: string | null; next: string | null };
}
