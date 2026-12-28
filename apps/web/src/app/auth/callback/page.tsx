"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { refreshAccessToken } from "@/lib/api-client";
import { safeReturnPath, withReturnTo } from "@/lib/return-path";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const returnTo = safeReturnPath(searchParams.get("returnTo"));

    // The API set the refresh cookie during OAuth; trade it for an access token.
    refreshAccessToken()
      .then((token) => router.replace(token ? returnTo : withReturnTo("/login", returnTo)))
      // The page there offers to try again.
      .catch(() => router.replace(returnTo));
  }, [searchParams, router]);

  return <p>Входимо…</p>;
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<p>Входимо…</p>}>
      <CallbackHandler />
    </Suspense>
  );
}
