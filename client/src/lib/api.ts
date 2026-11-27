import axios, { type AxiosRequestConfig } from 'axios';

const TOKEN_KEY = 'aurelia_token';

export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL as string) || '/api/v1',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new CustomEvent('aurelia:unauthorized'));
    }
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED' ? 'The server took too long to respond' : 'Unable to connect to the server');
    return Promise.reject(new ApiClientError(message, error.response?.status || 0, error.response?.data));
  }
);

export class ApiClientError extends Error {
  status: number;
  details: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.details = details;
  }
}

export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
export const getToken = () => localStorage.getItem(TOKEN_KEY);

async function request<T>(method: string, path: string, data?: unknown, params?: Record<string, unknown>, config?: AxiosRequestConfig): Promise<T> {
  const response = await api.request({ method, url: path, data, params, ...config });
  return response.data as T;
}

export const apiGet = <T = any>(path: string, params?: Record<string, unknown>) => request<T>('GET', path, undefined, params);
export const apiPost = <T = any>(path: string, data?: unknown, config?: AxiosRequestConfig) => request<T>('POST', path, data, undefined, config);
export const apiPatch = <T = any>(path: string, data?: unknown) => request<T>('PATCH', path, data);
export const apiPut = <T = any>(path: string, data?: unknown) => request<T>('PUT', path, data);
export const apiDelete = <T = any>(path: string) => request<T>('DELETE', path);

/** Most endpoints wrap data in `{ success, data }`; dashboards return plain objects. */
export const unwrap = <T = any>(response: any): T => (response && typeof response === 'object' && 'data' in response ? response.data : response) as T;
export const unwrapList = <T = any>(response: any): { items: T[]; meta?: any } => ({
  items: Array.isArray(response?.data) ? response.data : Array.isArray(response) ? response : [],
  meta: response?.meta,
});

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.';
