"use client";

import { useEffect, useState, type ComponentType, type SVGProps } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/features/auth/api";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/lib/cn";
import { ChainFilterList } from "./ChainFilterList";
import {
  HomeIcon,
  CartIcon,
  HeartIcon,
  UserIcon,
  LogoutIcon,
  MenuIcon,
  CloseIcon,
} from "./nav-icons";

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  isEnabled: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Дашборд", href: "/dashboard", icon: HomeIcon, isEnabled: true },
  { label: "Кошик", href: "/cart", icon: CartIcon, isEnabled: true },
  { label: "Улюблені", href: "/favorites", icon: HeartIcon, isEnabled: true },
  { label: "Акаунт", href: "/account", icon: UserIcon, isEnabled: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const clearAccessToken = useAuthStore((state) => state.clearAccessToken);
  // Below lg the sidebar is a drawer opened from the top bar.
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    // Keep the page behind the open drawer from scrolling.
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleSignOut = async () => {
    try {
      await logout();
    } catch {
      // мережева помилка не має блокувати локальний вихід
    } finally {
      clearAccessToken();
      router.replace("/login");
    }
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-gray-200 bg-white px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Відкрити меню"
          aria-expanded={isOpen}
          aria-controls="app-sidebar"
          className="-ml-2 rounded-md p-2 text-gray-600 hover:bg-gray-50"
        >
          <MenuIcon className="h-6 w-6" />
        </button>
        <span className="text-lg font-semibold">Pricerush</span>
      </header>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={close}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between overflow-y-auto border-r border-gray-200 bg-white px-4 py-6 transition-transform",
          "lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-56 lg:shrink-0 lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="px-2 text-lg font-semibold">Pricerush</span>
            <button
              type="button"
              onClick={close}
              aria-label="Закрити меню"
              className="rounded-md p-2 text-gray-500 hover:bg-gray-50 lg:hidden"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          <nav className="mt-8 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <SidebarLink
                key={item.href}
                item={item}
                isActive={pathname.startsWith(item.href)}
                onNavigate={close}
              />
            ))}
          </nav>

          <ChainFilterList />
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-500 hover:bg-gray-50"
        >
          <LogoutIcon className="h-5 w-5" />
          Вийти
        </button>
      </aside>
    </>
  );
}

interface SidebarLinkProps {
  item: NavItem;
  isActive: boolean;
  onNavigate: () => void;
}

function SidebarLink({ item, isActive, onNavigate }: SidebarLinkProps) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-gray-50 ${
        isActive ? "bg-green-50 font-medium text-green-700" : "text-gray-600"
      }`}
    >
      <Icon className="h-5 w-5" />
      {item.label}
    </Link>
  );
}
