/**
 * Cliente HTTP único para `portfolio-blog-api`.
 * La URL base se lee de VITE_API_URL (ver .env.example).
 */

import type {
  ApiDashboardMetrics,
  ApiPost,
  ApiPostPayload,
} from '@shared/model/api.model';

export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000').replace(
  /\/+$/,
  '',
);

export type ApiClientErrorKind =
  | 'red'
  | 'conflicto'
  | 'validacion'
  | 'no-encontrado'
  | 'servidor'
  | 'respuesta';

/** Error con un mensaje pensado para mostrarse en un toast, nunca el error crudo. */
export class ApiClientError extends Error {
  readonly kind: ApiClientErrorKind;
  readonly status: number | null;

  constructor(message: string, kind: ApiClientErrorKind, status: number | null = null) {
    super(message);
    this.name = 'ApiClientError';
    this.kind = kind;
    this.status = status;
  }
}

function friendlyMessage(status: number, raw: unknown): string {
  const detail = extraerDetalle(raw);
  if (status === 409) {
    return detail || 'Ya existe un artículo con ese slug o la operación ya fue procesada.';
  }
  if (status === 422) {
    return detail ? `Revisa los campos: ${detail}` : 'Revisa los campos del artículo e inténtalo de nuevo.';
  }
  if (status === 404) {
    return detail || 'No se encontró el artículo solicitado.';
  }
  if (status >= 500) {
    return 'La API local tuvo un problema. Inténtalo de nuevo en unos segundos.';
  }
  return detail || `No se pudo completar la petición (${status}).`;
}

function extraerDetalle(raw: unknown): string {
  if (typeof raw === 'string' && raw.trim()) return raw.trim();
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (typeof item === 'string') return item;
        const obj = item as { msg?: string; loc?: unknown[] };
        const campo = Array.isArray(obj?.loc) ? String(obj.loc[obj.loc.length - 1] ?? '') : '';
        return campo ? `${campo}: ${obj?.msg ?? 'valor inválido'}` : String(obj?.msg ?? 'valor inválido');
      })
      .filter(Boolean)
      .join('; ');
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as { detail?: unknown; message?: unknown };
    return extraerDetalle(obj.detail ?? obj.message ?? '');
  }
  return '';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiClientError(
      'No se pudo conectar con la API local. Verifica que portfolio-blog-api esté en http://127.0.0.1:8000.',
      'red',
    );
  }

  if (!response.ok) {
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    const kind: ApiClientErrorKind =
      response.status === 409
        ? 'conflicto'
        : response.status === 422
          ? 'validacion'
          : response.status === 404
            ? 'no-encontrado'
            : response.status >= 500
              ? 'servidor'
              : 'respuesta';
    throw new ApiClientError(friendlyMessage(response.status, body), kind, response.status);
  }

  const text = await response.text();
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiClientError('La API devolvió una respuesta inesperada.', 'respuesta', response.status);
  }
}

function nuevaClaveIdempotencia(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cms-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const apiClient = {
  getMetrics(): Promise<ApiDashboardMetrics> {
    return request<ApiDashboardMetrics>('/api/v1/cms/metrics');
  },

  listPosts(): Promise<ApiPost[]> {
    return request<ApiPost[]>('/api/v1/posts');
  },

  createPost(payload: ApiPostPayload): Promise<ApiPost> {
    return request<ApiPost>('/api/v1/posts', {
      method: 'POST',
      headers: { 'Idempotency-Key': nuevaClaveIdempotencia() },
      body: JSON.stringify(payload),
    });
  },

  updatePost(slug: string, payload: ApiPostPayload): Promise<ApiPost> {
    return request<ApiPost>(`/api/v1/posts/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deletePost(slug: string): Promise<unknown> {
    return request<unknown>(`/api/v1/posts/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
  },
};

export function mensajeApi(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Ocurrió un error inesperado al hablar con la API.';
}
