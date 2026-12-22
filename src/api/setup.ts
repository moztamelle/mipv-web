import axios, { AxiosError, AxiosInstance } from 'axios';
import { ApiResult, HTTP_STATUS, HttpError } from './api-response-status';
import { clearSession, getToken } from './session';
import { compressImage } from '@/utils/compress-image';

export const BASE_URL: string = (import.meta.env.VITE_API_URL ?? 'http://localhost:3040').replace(/\/$/, '');

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 25000,
  headers: { 'Content-Type': 'application/json' },
});

export const fileUrl = (name?: string | null): string | undefined =>
  name ? `${BASE_URL}/api/file/${encodeURIComponent(name)}` : undefined;

let unauthorizedHandler: (() => void) | undefined;

/** O que fazer quando a sessão deixa de ser válida (401 com sessão): ir para o login. */
export const setUnauthorizedHandler = (handler?: () => void) => {
  unauthorizedHandler = handler;
};

let passwordChangeHandler: (() => void) | undefined;

/** Palavra-passe temporária: a API recusa tudo até ser trocada. */
export const setPasswordChangeHandler = (handler?: () => void) => {
  passwordChangeHandler = handler;
};

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Basic ${token}`;
  return config;
});

const toHttpError = (error: unknown): HttpError => {
  const axiosError = error as AxiosError<HttpError>;
  if (axiosError.response) {
    const data = axiosError.response.data;
    if (axiosError.response.status === 401 && getToken() && !axiosError.config?.url?.includes('/api/user/')) {
      clearSession();
      unauthorizedHandler?.();
    }
    if (data?.status === HTTP_STATUS.PASSWORD_CHANGE_REQUIRED) passwordChangeHandler?.();
    return typeof data === 'object' && data ? data : { status: HTTP_STATUS.UNEXPECTED_ERROR };
  }
  if (axiosError.request) return { status: HTTP_STATUS.NETWORK_ERROR };
  return { status: HTTP_STATUS.UNEXPECTED_ERROR };
};

/** Pedido à API que nunca lança: devolve { ok, data } ou { ok: false, error }. */
export async function request<T>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  options: { data?: unknown; params?: Record<string, unknown> } = {}
): Promise<ApiResult<T>> {
  try {
    const response = await apiClient.request<T>({ method, url, data: options.data, params: options.params });
    return { ok: true, data: response.data };
  } catch (error) {
    return { ok: false, error: toHttpError(error) };
  }
}

/** Envio de uma imagem (multipart). Vai reduzida até 500 KB. */
export async function uploadFile<T>(url: string, field: string, original: File, extra?: Record<string, string>): Promise<ApiResult<T>> {
  const file = await compressImage(original);
  const form = new FormData();
  Object.entries(extra ?? {}).forEach(([k, v]) => form.append(k, v));
  form.append(field, file);
  try {
    const response = await apiClient.post<T>(url, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    return { ok: true, data: response.data };
  } catch (error) {
    return { ok: false, error: toHttpError(error) };
  }
}

/**
 * Formulário com um documento anexo (campo ficheiro). Tem mais tempo do que os outros pedidos: pode ter 20 MB.
 * Um documento que seja imagem vai reduzido até 500 KB (lado maior até 2400 px, para o texto se ler); os outros ficheiros vão como estão.
 */
export async function sendForm<T>(method: 'post' | 'put', url: string, values: Record<string, string>, anexo: File | null): Promise<ApiResult<T>> {
  const file = anexo?.type.startsWith('image/') ? await compressImage(anexo, 2400) : anexo;
  const form = new FormData();
  Object.entries(values).forEach(([k, v]) => form.append(k, v));
  if (file) form.append('ficheiro', file);
  try {
    const response = await apiClient.request<T>({ method, url, data: form, timeout: 300_000, headers: { 'Content-Type': 'multipart/form-data' } });
    return { ok: true, data: response.data };
  } catch (error) {
    return { ok: false, error: toHttpError(error) };
  }
}

export default apiClient;
