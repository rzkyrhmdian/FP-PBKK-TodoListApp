import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getApiUrl, getCachedApiUrl } from '../constants/config';
import { AuthResponse, Todo, TodoFilterOptions, TodoListResponse, User, UserProfileResponse } from '../types';

const ACCESS_TOKEN_KEY = '@todoflow_access_token';
const REFRESH_TOKEN_KEY = '@todoflow_refresh_token';
const CURRENT_USER_KEY = '@todoflow_current_user';

class ApiClient {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private isInitialized = false;

  async init(): Promise<void> {
    if (this.isInitialized) return;
    await getApiUrl();
    await this.loadTokens();
    this.isInitialized = true;
  }

  private async loadTokens(): Promise<void> {
    try {
      this.accessToken = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
      this.refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
    } catch (e) {
      console.warn('Failed to load tokens from AsyncStorage', e);
    }
  }

  private async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    await AsyncStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  async clearTokens(): Promise<void> {
    this.accessToken = null;
    this.refreshToken = null;
    await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
    await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  }

  private async getHeaders(includeAuth = true, isMultipart = false): Promise<Record<string, string>> {
    const headers: Record<string, string> = {};
    if (!isMultipart) {
      headers['Content-Type'] = 'application/json';
    }
    if (includeAuth) {
      if (!this.accessToken) {
        await this.loadTokens();
      }
      if (this.accessToken) {
        headers['Authorization'] = `Bearer ${this.accessToken}`;
      }
    }
    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    let data: any = {};
    const text = await response.text();
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }

    if (!response.ok) {
      const errorMsg = data.message || `API Error: ${response.status} ${response.statusText}`;
      throw new Error(Array.isArray(errorMsg) ? errorMsg.join(', ') : errorMsg);
    }

    return data as T;
  }

  private async fetchWithAuth<T>(
    endpoint: string,
    options: RequestInit = {},
    retry = true
  ): Promise<T> {
    await this.init();
    const baseUrl = getCachedApiUrl();
    const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;

    const isMultipart = options.body instanceof FormData;
    const headers = await this.getHeaders(true, isMultipart);
    
    const fetchOptions: RequestInit = {
      ...options,
      headers: {
        ...headers,
        ...(options.headers as Record<string, string>),
      },
    };

    let response = await fetch(url, fetchOptions);

    if (response.status === 401 && retry) {
      try {
        await this.refreshAccessToken();
        const refreshedHeaders = await this.getHeaders(true, isMultipart);
        fetchOptions.headers = {
          ...refreshedHeaders,
          ...(options.headers as Record<string, string>),
        };
        response = await fetch(url, fetchOptions);
      } catch (err) {
        await this.clearTokens();
        throw new Error('Sesi telah berakhir. Silakan login kembali.');
      }
    }

    return this.handleResponse<T>(response);
  }

  // --- Auth Endpoints ---

  async register(email: string, username: string, name: string, password: string): Promise<any> {
    await this.init();
    const baseUrl = getCachedApiUrl();
    const headers = await this.getHeaders(false);
    
    const response = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ email, username, name, password }),
    });

    return this.handleResponse(response);
  }

  async login(username: string, password: string): Promise<AuthResponse> {
    await this.init();
    const baseUrl = getCachedApiUrl();
    const headers = await this.getHeaders(false);

    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ username, password }),
    });

    const data = await this.handleResponse<AuthResponse>(response);
    await this.saveTokens(data.access_token, data.refresh_token);
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(data.user));
    return data;
  }

  async logout(): Promise<void> {
    try {
      await this.fetchWithAuth('/auth/logout', { method: 'POST' }, false);
    } catch {
      // ignore
    } finally {
      await this.clearTokens();
    }
  }

  async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      await this.loadTokens();
    }
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    const baseUrl = getCachedApiUrl();
    const headers = await this.getHeaders(false);

    const response = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ refreshToken: this.refreshToken }),
    });

    const data = await this.handleResponse<{ access_token: string; refresh_token?: string }>(response);
    const newRefresh = data.refresh_token || this.refreshToken;
    await this.saveTokens(data.access_token, newRefresh);
    return data.access_token;
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const userStr = await AsyncStorage.getItem(CURRENT_USER_KEY);
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }

  async setCurrentUser(user: User): Promise<void> {
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  }

  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  // --- Todos Endpoints ---

  async getTodos(options?: TodoFilterOptions): Promise<TodoListResponse> {
    const params = new URLSearchParams();
    const { 
      search, 
      priority, 
      category, 
      isPublic, 
      isCompleted, 
      dueDate, 
      startDate, 
      endDate, 
      sortBy, 
      sortOrder, 
      page = 1, 
      limit = 15 
    } = options || {};

    if (search) params.append('search', search);
    if (priority && priority !== 'all') params.append('priority', priority);
    if (category && category !== 'all') params.append('category', category);
    if (isPublic !== undefined) params.append('isPublic', String(isPublic));
    if (isCompleted !== undefined) params.append('isCompleted', String(isCompleted));
    if (dueDate) params.append('dueDate', dueDate);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (sortBy) params.append('sortBy', sortBy);
    if (sortOrder) params.append('sortOrder', sortOrder);
    if (page) params.append('page', String(page));
    if (limit) params.append('limit', String(limit));

    const queryStr = params.toString();
    const endpoint = `/todos${queryStr ? `?${queryStr}` : ''}`;
    return this.fetchWithAuth<TodoListResponse>(endpoint, { method: 'GET' });
  }

  async getPublicTodos(options?: TodoFilterOptions): Promise<TodoListResponse> {
    const params = new URLSearchParams();
    const { 
      search, 
      priority, 
      category, 
      isCompleted, 
      dueDate, 
      startDate, 
      endDate, 
      sortBy, 
      sortOrder, 
      page = 1, 
      limit = 15 
    } = options || {};

    if (search) params.append('search', search);
    if (priority && priority !== 'all') params.append('priority', priority);
    if (category && category !== 'all') params.append('category', category);
    if (isCompleted !== undefined) params.append('isCompleted', String(isCompleted));
    if (dueDate) params.append('dueDate', dueDate);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (sortBy) params.append('sortBy', sortBy);
    if (sortOrder) params.append('sortOrder', sortOrder);
    if (page) params.append('page', String(page));
    if (limit) params.append('limit', String(limit));

    const queryStr = params.toString();
    const endpoint = `/todos/public${queryStr ? `?${queryStr}` : ''}`;
    return this.fetchWithAuth<TodoListResponse>(endpoint, { method: 'GET' });
  }

  async getTodoById(id: string): Promise<Todo> {
    return this.fetchWithAuth<Todo>(`/todos/${id}`, { method: 'GET' });
  }

  async createTodo(todo: Partial<Todo>): Promise<Todo> {
    return this.fetchWithAuth<Todo>('/todos', {
      method: 'POST',
      body: JSON.stringify(todo),
    });
  }

  async updateTodo(id: string, updates: Partial<Todo>): Promise<Todo> {
    return this.fetchWithAuth<Todo>(`/todos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async deleteTodo(id: string): Promise<{ success: boolean; message?: string }> {
    return this.fetchWithAuth<{ success: boolean; message?: string }>(`/todos/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Users & Community Endpoints (Fase 1.5) ---

  async getProfile(): Promise<UserProfileResponse> {
    return this.fetchWithAuth<UserProfileResponse>('/users/me', {
      method: 'GET',
    });
  }

  async updateProfile(updates: { name?: string; email?: string }): Promise<{ message: string; user: User }> {
    return this.fetchWithAuth<{ message: string; user: User }>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<{ message: string }> {
    return this.fetchWithAuth<{ message: string }>('/users/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  }

  // --- Scheduler & Reminders (Fase 1.4) ---

  async triggerReminders(): Promise<{
    message: string;
    scanned: number;
    sent: number;
    details: any[];
    timestamp: string;
  }> {
    return this.fetchWithAuth<{
      message: string;
      scanned: number;
      sent: number;
      details: any[];
      timestamp: string;
    }>('/scheduler/trigger-reminders', {
      method: 'POST',
    });
  }

  // --- Users & Community Endpoints ---

  async searchUsers(search: string): Promise<User[]> {
    const params = new URLSearchParams();
    if (search) params.append('search', search);

    const queryStr = params.toString();
    const data = await this.fetchWithAuth<any>(`/users/search${queryStr ? `?${queryStr}` : ''}`, {
      method: 'GET',
    });

    return Array.isArray(data) ? data : data.users || [];
  }

  async getUserPublicTodos(userId: string): Promise<Todo[]> {
    const data = await this.fetchWithAuth<any>(`/users/${userId}/todos`, {
      method: 'GET',
    });

    return Array.isArray(data) ? data : data.todos || [];
  }

  // --- Multer Image Upload ---

  async uploadImage(
    imageUri: string,
    filename?: string,
    mimeType?: string,
  ): Promise<{
    imagePath: string;
    filename?: string;
    originalName?: string;
    size?: number;
    mimetype?: string;
  }> {
    const formData = new FormData();
    const cleanFilename = filename || `photo_${Date.now()}.jpg`;
    const cleanType = mimeType || 'image/jpeg';

    if (Platform.OS === 'web') {
      const blobResponse = await fetch(imageUri);
      const blob = await blobResponse.blob();
      const file = new File([blob], cleanFilename, { type: blob.type || cleanType });
      formData.append('image', file);
    } else {
      formData.append('image', {
        uri: imageUri,
        name: cleanFilename,
        type: cleanType,
      } as any);
    }

    return this.fetchWithAuth<{
      imagePath: string;
      filename?: string;
      originalName?: string;
      size?: number;
      mimetype?: string;
    }>('/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async deleteUploadedFile(filename: string): Promise<{ message: string; filename: string }> {
    return this.fetchWithAuth<{ message: string; filename: string }>(`/upload/${filename}`, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();

