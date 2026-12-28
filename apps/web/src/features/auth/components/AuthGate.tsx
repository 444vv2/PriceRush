"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { refreshAccessToken } from "@/lib/api-client";
import { loginPath } from "@/lib/return-path";
import { useAuthStore } from "@/stores/auth-store";

/** Renders the app only for a signed-in user; everyone else goes to /login. */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const hasToken = useAuthStore((state) => Boolean(state.accessToken));

  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Read the store directly: during hydration hasToken is still false.
    if (useAuthStore.getState().accessToken) return;

    // A new tab has no access token, but the refresh cookie may still be valid.
    refreshAccessToken()
      .then((token) => {
        if (!token) router.replace(loginPath());
      })
      // The session may be fine, so do not ask for the password again.
      .catch(() => setHasFailed(true));
  }, [router, attempt]);

  if (!hasToken && hasFailed) {
    const retry = () => {
      setHasFailed(false);
      setAttempt((n) => n + 1);
    };
    return (
      <div className="p-6">
        <Notice isError>Сайт тимчасово не відповідає.</Notice>
        <Button variant="outline" onClick={retry}>
          Спробувати ще раз
        </Button>
      </div>
    );
  }

  if (!hasToken) {
    return (
      <p role="status" className="p-6 text-muted">
        Завантаження…
      </p>
    );
  }

  return children;
}
