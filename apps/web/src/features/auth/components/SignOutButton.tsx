"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { endSession } from "@/lib/api-client";
import { logout } from "../api";

export function SignOutButton() {
  const [hasFailed, setHasFailed] = useState(false);

  const handleSignOut = async () => {
    setHasFailed(false);
    try {
      await logout();
    } catch {
      // Only the api can clear the session cookie; without that the next
      // person at this computer would still be signed in.
      setHasFailed(true);
      return;
    }
    // Loads the page anew, so nothing of this account stays in memory.
    endSession("/login");
  };

  return (
    <>
      <Button variant="outline" onClick={handleSignOut}>
        Вийти
      </Button>
      {hasFailed && (
        <p role="alert" className="mt-3 text-danger">
          Не вдалося вийти. Спробуйте ще раз.
        </p>
      )}
    </>
  );
}
