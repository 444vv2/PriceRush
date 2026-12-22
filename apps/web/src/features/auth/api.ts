import { apiPost, ApiError } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";

export { ApiError as AuthApiError };

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload extends LoginPayload {
  name: string;
}

interface AuthResponse {
  accessToken: string;
}

export function loginWithCredentials(payload: LoginPayload) {
  return apiPost<AuthResponse>("/auth/login", payload).then((res) => {
    useAuthStore.getState().setAccessToken(res.accessToken);
    return res;
  });
}

export function registerWithCredentials(payload: RegisterPayload) {
  return apiPost<AuthResponse>("/auth/register", payload).then((res) => {
    useAuthStore.getState().setAccessToken(res.accessToken);
    return res;
  });
}

export function logout() {
  return apiPost<{ success: boolean }>("/auth/logout", {});
}

