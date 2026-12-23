import type { ReactNode } from 'react';
import { ValueProps } from './ValueProps';

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="hidden bg-neutral-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <span className="text-lg font-semibold text-white">PriceRush</span>
        <ValueProps />
        <span className="text-xs text-neutral-500">© {new Date().getFullYear()} PriceRush</span>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">{children}</div>
    </div>
  );
}
