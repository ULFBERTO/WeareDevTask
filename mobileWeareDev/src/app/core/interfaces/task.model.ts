export type TaskStatus = 'pendiente' | 'completada' | 'pospuesta';

export interface Task {
    id: number;
    title: string;
    description?: string | null;
    status: TaskStatus;
    due_date: string;
    created_at: string;
    updated_at: string;
    created_by: number | null;
    created_by_username?: string;
    assigned_to: number | null;
    assigned_to_username?: string;
    is_deleted: boolean;
    deleted_at?: string | null;
    is_upcoming: boolean;
}

export interface CreateTaskPayload {
    title: string;
    description?: string;
    status: TaskStatus;
    due_date: string;
    assigned_to: number;
}