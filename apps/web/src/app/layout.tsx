import type { ReactNode } from "react";
import "./globals.css";
// Next preloads the 404 page's styles on every route; loading them here makes use of that.
import "./fonts";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
