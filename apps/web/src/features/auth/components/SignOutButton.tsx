"use client";

import { Button } from "@/components/ui/Button";
import { endSession } from "@/lib/api-client";
import { logout } from "../api";

export function SignOutButton() {
  const handleSignOut = async () => {
    try {
      await logout();
    } catch {
      // мережева помилка не має блокувати локальний вихід
    } finally {
      // Loads the page anew, so nothing of this account stays in memory.
      endSession();
    }
  };

  return (
    <Button variant="outline" onClick={handleSignOut}>
      Вийти
    </Button>
  );
}
