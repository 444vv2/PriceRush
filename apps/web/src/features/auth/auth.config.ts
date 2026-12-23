import { API_URL } from "@/lib/api-url";

export const OAUTH_PROVIDERS = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
] as const;

export type OAuthProviderId = (typeof OAUTH_PROVIDERS)[number]["id"];


export function getOAuthUrl(provider: OAuthProviderId, returnTo?: string) {
  const query = returnTo ? `?${new URLSearchParams({ returnTo })}` : "";
  return `${API_URL}/auth/${provider}${query}`;
}
