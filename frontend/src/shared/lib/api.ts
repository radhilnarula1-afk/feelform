export class ApiError extends Error {
  code: string;
  status: number;
  fields: Record<string, string>;

  constructor(
    message: string,
    code = "UNKNOWN_ERROR",
    status = 500,
    fields: Record<string, string> = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code = "HTTP_ERROR";
    let fields: Record<string, string> = {};
    try {
      const data = await res.json();
      if (data?.error) {
        message = data.error.message || message;
        code = data.error.code || code;
        fields = data.error.fields || {};
      }
    } catch {
      // Ignore JSON parse errors on non-JSON responses
    }
    throw new ApiError(message, code, res.status, fields);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}
