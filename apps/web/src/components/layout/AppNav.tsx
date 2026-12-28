"use client";

import { useEffect, type ComponentType, type SVGProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchBar } from "@/features/search/components/SearchBar";
import { useCartCountStore } from "@/stores/cart-count-store";
import { CartIcon, ClockIcon, HeartIcon, UserIcon } from "./nav-icons";

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const HOME: NavItem = { label: "Табло", href: "/dashboard", icon: ClockIcon };
const NAV_ITEMS: NavItem[] = [
  { label: "Кошик", href: "/cart", icon: CartIcon },
  { label: "Улюблені", href: "/favorites", icon: HeartIcon },
  { label: "Акаунт", href: "/account", icon: UserIcon },
];

/** Logo, search and links on top; on phones the links move to a bar at the bottom. */
export function AppNav() {
  const pathname = usePathname();
  const cartCount = useCartCountStore((state) => state.count);
  const refreshCartCount = useCartCountStore((state) => state.refresh);

  useEffect(() => {
    void refreshCartCount();
  }, [refreshCartCount]);

  const labelOf = (item: NavItem) =>
    item.href === "/cart" && cartCount ? `${item.label}, ${cartCount}` : item.label;
  const currentOf = (item: NavItem) =>
    pathname.startsWith(item.href) ? ("page" as const) : undefined;

  return (
    <>
      <header className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:gap-8 sm:px-10 sm:py-4">
        <Link href={HOME.href} className="font-display text-xl font-semibold sm:text-3xl">
          PriceRush
        </Link>
        <SearchBar />
        <nav aria-label="Головне меню" className="hidden gap-6 font-medium md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={currentOf(item)}
              className="flex min-h-11 items-center whitespace-nowrap text-muted underline-offset-4 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline"
            >
              {labelOf(item)}
            </Link>
          ))}
        </nav>
      </header>

      <nav
        aria-label="Головне меню"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {[HOME, ...NAV_ITEMS].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={currentOf(item)}
              className="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm text-muted aria-[current=page]:text-ink"
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              {labelOf(item)}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
