"use client";

import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/features/auth/api";
import { useAuthStore } from "@/stores/auth-store";
import { ChainFilterList } from "./ChainFilterList";
import {
  HomeIcon,
  CartIcon,
  HeartIcon,
  UserIcon,
  LogoutIcon,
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
    <aside className="flex h-screen w-56 shrink-0 flex-col justify-between overflow-y-auto border-r border-gray-200 px-4 py-6">
      <div>
        <span className="px-2 text-lg font-semibold">Pricerush</span>
        <nav className="mt-8 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <SidebarLink
              key={item.href}
              item={item}
              isActive={pathname.startsWith(item.href)}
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
  );
}

interface SidebarLinkProps {
  item: NavItem;
  isActive: boolean;
}

function SidebarLink({ item, isActive }: SidebarLinkProps) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-gray-50 ${
        isActive ? "bg-green-50 font-medium text-green-700" : "text-gray-600"
      }`}
    >
      <Icon className="h-5 w-5" />
      {item.label}
    </Link>
  );
}
