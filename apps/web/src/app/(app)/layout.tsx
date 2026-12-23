import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { AuthGate } from "@/features/auth/components/AuthGate";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <div className="flex">
        <Sidebar />
        {/* pt-14 leaves room for the mobile top bar; min-w-0 lets wide content shrink. */}
        <main className="min-h-screen min-w-0 flex-1 pt-14 lg:pt-0">{children}</main>
      </div>
    </AuthGate>
  );
}
