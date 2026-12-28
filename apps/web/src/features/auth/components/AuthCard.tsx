import type { ReactNode } from "react";
import { PageTitle } from "@/components/ui/PageTitle";

interface AuthCardProps {
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, subtitle, footer, children }: AuthCardProps) {
  return (
    <div className="w-full max-w-sm">
      <PageTitle>{title}</PageTitle>
      <p className="mt-2 text-muted">{subtitle}</p>
      <div className="mt-8">{children}</div>
      <p className="mt-8 text-muted">{footer}</p>
    </div>
  );
}
