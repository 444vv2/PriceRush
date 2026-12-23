import { apiGet, apiPost, apiPostFormData } from "@/lib/api-client";
import type { CurrentUser } from "./types";

export function getCurrentUser() {
  return apiGet<CurrentUser>("/auth/me");
}

export function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append("avatar", file);
  return apiPostFormData<{ avatarUrl: string }>("/auth/avatar", formData);
}

export interface TelegramLinkResponse {
  link: string;
  token: string;
  expiresAt: string;
}

export function getTelegramLink() {
  return apiPost<TelegramLinkResponse>("/auth/telegram/link", {});
}

export function unlinkTelegram() {
  return apiPost<{ success: boolean }>("/auth/telegram/unlink", {});
}

