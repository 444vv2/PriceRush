"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const accessToken = searchParams.get("accessToken");
    const returnTo = searchParams.get("returnTo") ?? "/dashboard";

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    setAccessToken(accessToken);
    router.replace(returnTo);
  }, [searchParams, router, setAccessToken]);

  return <p>Signing you in…</p>;
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<p>Signing you in…</p>}>
      <CallbackHandler />
    </Suspense>
  );
}

