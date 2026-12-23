"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { refreshAccessToken } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";

/** Renders the app only for a signed-in user; everyone else goes to /login. */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hasToken = useAuthStore((state) => Boolean(state.accessToken));

  useEffect(() => {
    // Read the store directly: during hydration hasToken is still false.
    if (useAuthStore.getState().accessToken) return;

    // A new tab has no access token, but the refresh cookie may still be valid.
    refreshAccessToken()
      .catch(() => null)
      .then((token) => {
        if (!token) router.replace("/login");
      });
  }, [router]);

  if (!hasToken) {
    return (
      <p role="status" className="p-6 text-sm text-gray-500">
        Завантаження…
      </p>
    );
  }

  return children;
}
