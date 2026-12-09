import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  isValidLanguage,
  translateApiMessageForLanguage,
} from './i18n/formatters';
import type { LanguageCode } from './i18n/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://smartds-backend.onrender.com';

function getActiveLanguage(): LanguageCode {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isValidLanguage(saved) ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('omp_auth_token');
  }

  setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('omp_auth_token', token);
    }
  }

  clearToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('omp_auth_token');
      localStorage.removeItem('omp_auth_user');
    }
  }

  getUser() {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('omp_auth_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  setUser(user: any) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('omp_auth_user', JSON.stringify(user));
    }
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        headers,
      });
    } catch (err) {
      const lang = getActiveLanguage();
      const rawMsg = err instanceof Error ? err.message : 'Failed to fetch';
      throw new Error(translateApiMessageForLanguage(rawMsg || 'Failed to fetch', lang));
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && typeof window !== 'undefined') {
        // Clear expired token and redirect if needed
        this.clearToken();
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login?expired=true';
        }
      }
      const lang = getActiveLanguage();
      const rawError = data.message || `Request failed with status ${response.status}`;
      throw new Error(translateApiMessageForLanguage(rawError, lang));
    }

    return data;
  }

  get<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  post<T>(endpoint: string, body?: any) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(endpoint: string, body?: any) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(endpoint: string, body?: any) {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(endpoint: string, body?: any) {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      body: body ? JSON.stringify(body) : undefined,
    });
  }
}

export const api = new ApiClient();
