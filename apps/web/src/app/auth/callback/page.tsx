"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { refreshAccessToken } from "@/lib/api-client";

// Same rule as the API: only same-site paths; "//host" or "/\host" leave the site,
// and so does "/<tab>/host", because URL parsing drops tabs and newlines.
function safeReturnPath(value: string | null): string {
  if (!value || !value.startsWith("/")) return "/dashboard";
  if (value.startsWith("//") || /[\\\t\r\n]/.test(value)) return "/dashboard";
  return value;
}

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
      .then((token) => router.replace(token ? returnTo : "/login"))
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
