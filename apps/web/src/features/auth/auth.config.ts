export const OAUTH_PROVIDERS = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
] as const;

export type OAuthProviderId = (typeof OAUTH_PROVIDERS)[number]["id"];

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export function getOAuthUrl(provider: OAuthProviderId, returnTo?: string) {
  const url = new URL(`/auth/${provider}`, API_URL);
  if (returnTo) url.searchParams.set("returnTo", returnTo);
  return url.toString();
}
