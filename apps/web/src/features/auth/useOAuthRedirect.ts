"use client";

import { useCallback, useState } from "react";
import { getOAuthUrl, type OAuthProviderId } from "./auth.config";

export function useOAuthRedirect() {
  const [pendingProvider, setPendingProvider] =
    useState<OAuthProviderId | null>(null);

  const startOAuth = useCallback((provider: OAuthProviderId) => {
    setPendingProvider(provider);
    window.location.href = getOAuthUrl(provider, "/dashboard");
  }, []);

  return { startOAuth, pendingProvider };
}
