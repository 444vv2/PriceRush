"use client";

import { useCallback, useState } from "react";
import { getOAuthUrl, type OAuthProviderId } from "./auth.config";

export function useOAuthRedirect() {
  const [pendingProvider, setPendingProvider] =
    useState<OAuthProviderId | null>(null);

  const startOAuth = useCallback((provider: OAuthProviderId) => {
    setPendingProvider(provider);
    const returnTo = window.location.pathname.includes("register")
      ? "/onboarding"
      : "/dashboard";
    window.location.href = getOAuthUrl(provider, returnTo);
  }, []);

  return { startOAuth, pendingProvider };
}
