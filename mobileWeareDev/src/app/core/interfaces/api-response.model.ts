export interface ApiPagination {
    page: number;
    pageSize: number;
    pageNext: number | null;
}

export interface ApiResponse<T> {
    data: T;
    status: number;
    pagination: ApiPagination | null;
}