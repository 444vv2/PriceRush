import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
// Next preloads the 404 page's styles on every route; loading them here makes use of that.
import { firaCondensed, firaSans } from "./fonts";

export const metadata: Metadata = {
  title: "PriceRush: акції супермаркетів Львова",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="uk"
      className={`${firaSans.variable} ${firaCondensed.variable}`}
      suppressHydrationWarning
    >
      {/* Extensions such as Grammarly add attributes to body before React loads. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
