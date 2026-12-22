import type { ApiResponseEnvelope } from "@/types/api";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? `${BACKEND_URL}/api/v1`;

export class ApiError extends Error {
  status: number;
  errorCode?: string;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errorCode?: string,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.errors = errors;
  }
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));

  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

export async function ensureCsrfCookie(): Promise<void> {
  if (typeof document === "undefined") {
    return;
  }

  await fetch(`${BACKEND_URL}/sanctum/csrf-cookie`, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
  });
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { isMultipart?: boolean } = {}
): Promise<ApiResponseEnvelope<T>> {
  const method = (options.method ?? "GET").toUpperCase();
  const isMutating = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  if (isMutating && !getCookie("XSRF-TOKEN")) {
    await ensureCsrfCookie();
  }

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (!options.isMultipart && !headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  const xsrf = getCookie("XSRF-TOKEN");
  if (xsrf) {
    headers.set("X-XSRF-TOKEN", xsrf);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    method,
    credentials: "include",
    headers,
  });

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      payload?.message || "حدث خطأ غير متوقع أثناء الاتصال بالخادم.",
      response.status,
      payload?.error_code,
      payload?.errors
    );
  }

  return payload as ApiResponseEnvelope<T>;
}

export function getPrivateEndpointUrl(apiPath: string): string {
  if (apiPath.startsWith("http")) {
    return apiPath;
  }
  if (apiPath.startsWith("/api/v1")) {
    return `${BACKEND_URL}${apiPath}`;
  }
  return `${API_URL}${apiPath}`;
}
