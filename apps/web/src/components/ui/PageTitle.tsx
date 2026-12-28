import type { ReactNode } from "react";

export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="font-display text-3xl font-semibold text-balance sm:text-4xl">{children}</h1>
  );
}
