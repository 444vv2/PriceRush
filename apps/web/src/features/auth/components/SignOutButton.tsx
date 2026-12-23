"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { LogoutIcon } from "@/components/layout/nav-icons";
import { useAuthStore } from "@/stores/auth-store";
import { logout } from "../api";

export function SignOutButton() {
  const router = useRouter();
  const clearAccessToken = useAuthStore((state) => state.clearAccessToken);

  const handleSignOut = async () => {
    try {
      await logout();
    } catch {
      // мережева помилка не має блокувати локальний вихід
    } finally {
      clearAccessToken();
      router.replace("/login");
    }
  };

  return (
    <Button variant="outline" onClick={handleSignOut}>
      <LogoutIcon aria-hidden="true" className="h-5 w-5" />
      Вийти
    </Button>
  );
}
