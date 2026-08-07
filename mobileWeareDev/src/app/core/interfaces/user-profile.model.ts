export interface UserLite {
    id: number;
    username: string;
}

export interface UserProfile {
    id: number;
    username: string;
    email: string;
    name?: string;
    is_parent: boolean;
    parent_code: string | null;
    parent?: UserLite | null;
}

export interface Child {
    id: number;
    username: string;
}

export interface LoginResponse {
    access: string;
    refresh: string;
}

export interface RefreshResponse {
    access: string;
    refresh?: string;
}