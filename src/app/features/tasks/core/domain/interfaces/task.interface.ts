export namespace ITask {
  export interface Item {
    id: number;
    title: string;
    description: string | null;
    status: Status;
    dueDate: string;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    deleted: boolean;
  }

  export enum Status {
    PENDING = 'pending',
    COMPLETED = 'completed',
    POSTPONED = 'postponed',
  }

  export interface CreateRequest {
    description: string;
    createdBy: string;
    dueDate: string;
    title: string;
  }

  export interface UpdateRequest {
    description: string;
    dueDate: string;
    title: string;
  }

  export interface RowItem {
    id: number;
    title: string;
    description: string | null;
    status: string;
    due_date: string;
    created_at: string;
    updated_at: string;
    created_by: string;
    deleted: number;
  }

  export interface FilterGetTasks {
    status: Status | 'All';
    search: string;
  }

  export const HOURS_NEXT_TO_EXPIRE = 48;
}
