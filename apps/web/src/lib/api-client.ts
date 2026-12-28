import { useAuthStore } from "@/stores/auth-store";
import { API_URL } from "./api-url";
import { loginPath } from "./return-path";


export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** The user id inside an access token. */
const accountOf = (token: string): string =>
  JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub;

/** Null means the session is over. Any other failure throws: the api may be restarting. */
export async function refreshAccessToken(): Promise<string | null> {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });

  if (res.status === 401) return null;
  if (!res.ok) throw new ApiError(res.status, "Refresh failed");

  const data: { accessToken: string | null } = await res.json();
  if (!data.accessToken) return null;
  const previous = useAuthStore.getState().accessToken;
  useAuthStore.getState().setAccessToken(data.accessToken);
  if (previous && accountOf(previous) !== accountOf(data.accessToken)) {
    // Someone else signed in from another tab, and the cookie is theirs now. Show
    // their page; what was pressed on the old one must not change their data, so
    // the request waiting for this token never goes on.
    window.location.reload();
    return new Promise(() => {});
  }
  return data.accessToken;
}

/**
 * The refresh token is gone too: forget the session and go to the login page.
 * Called only when a token was sent, so an anonymous request does not trigger
 * a redirect. After signing in again the user is back on the same page.
 */
export function endSession(nextPage = loginPath()): void {
  useAuthStore.getState().clearAccessToken();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.replace(nextPage);
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  isRetry = false,
): Promise<T> {
  const token = useAuthStore.getState().accessToken;

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...init.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  // On /auth/login a 401 means a wrong password, not an expired session.
  if (res.status === 401 && !isRetry && path !== "/auth/login") {
    const refreshed = await refreshAccessToken();
    if (refreshed) return request<T>(path, init, true);
    if (token) endSession();
    throw new ApiError(401, "Session expired");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, data?.message ?? "Request failed");
  }

  return res.json();
}

export function apiGet<T>(path: string) {
  return request<T>(path, { method: "GET" });
}

export function apiPost<T>(path: string, body: unknown) {
  return request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function apiPostFormData<T>(path: string, formData: FormData) {
  return request<T>(path, { method: "POST", body: formData });
}
