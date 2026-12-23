import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Loading, empty and error text that stands in for the content of a page or a block. */
export function Notice({ children, isError }: { children: ReactNode; isError?: boolean }) {
  return (
    <p role={isError ? "alert" : "status"} className={cn("py-6", isError ? "text-danger" : "text-muted")}>
      {children}
    </p>
  );
}
