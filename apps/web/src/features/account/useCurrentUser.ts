"use client";

import { useCallback, useEffect, useState } from "react";
import { getCurrentUser } from "./api";
import { ApiError } from "@/lib/api-client";
import type { CurrentUser } from "./types";

interface UseCurrentUserResult {
  user: CurrentUser | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useCurrentUser(): UseCurrentUserResult {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    try {
      const data = await getCurrentUser();
      setUser(data);
      setError(null);
    } catch (err) {
      // The session is over: apiGet is already opening the login page.
      if (err instanceof ApiError && err.status === 401) return;
      setError("Не вдалося завантажити профіль. Спробуйте пізніше.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return { user, isLoading, error, refetch: fetchUser };
}

