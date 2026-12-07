export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  username: string;
  email: string;
  name?: string;
  createdAt?: string;
  _count?: {
    todos?: number;
  };
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  imagePath?: string;
  dueDate?: string;
  priority: Priority | string;
  category?: string;
  isPublic: boolean;
  reminderSent?: boolean;
  userId: string;
  user?: {
    id: string;
    username: string;
    name?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
}

export interface TodoListResponse {
  data: Todo[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
    completedCount: number;
    pendingCount: number;
  };
}

export interface TodoFilterOptions {
  search?: string;
  priority?: string;
  category?: string;
  isPublic?: boolean;
  isCompleted?: boolean;
  dueDate?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface UserProfileResponse {
  user: User & { updatedAt?: string };
  stats: {
    totalTodos: number;
    completedTodos: number;
    pendingTodos: number;
    publicTodos: number;
  };
}

