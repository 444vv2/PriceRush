import type { ReactNode } from "react";
import { AppNav } from "@/components/layout/AppNav";
import { AuthGate } from "@/features/auth/components/AuthGate";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <AppNav />
      {/* pb-24 leaves room for the navigation bar at the bottom of a phone. */}
      <main className="mx-auto max-w-7xl px-4 pt-3 pb-24 sm:px-10 md:pb-14">{children}</main>
    </AuthGate>
  );
}
