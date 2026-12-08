"use client";

import React from "react";
import { sound } from "@/utils/sound";
import {
  Bell,
  Package,
  PlusCircle,
  Calculator as CalcIcon,
  User,
  Search,
  Truck,
  Car,
} from "lucide-react";

export type CustomerTab = "orders" | "create" | "calc" | "profile";
export type DriverTab = "catalog" | "my_trips" | "profile";

interface BottomNavProps {
  currentRole: "customer" | "driver";
  customerTab: CustomerTab;
  setCustomerTab: (tab: CustomerTab) => void;
  driverTab: DriverTab;
  setDriverTab: (tab: DriverTab) => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  variant: "desktop" | "telegram";
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
  badge?: number;
  accent?: boolean;
  onClick: () => void;
}

export function BottomNav({
  currentRole,
  customerTab,
  setCustomerTab,
  driverTab,
  setDriverTab,
  unreadCount,
  onOpenNotifications,
  variant,
}: BottomNavProps) {
  const items: NavItem[] =
    currentRole === "customer"
      ? [
          {
            id: "notifications",
            label: "События",
            icon: <Bell className="w-[18px] h-[18px]" />,
            active: false,
            badge: unreadCount,
            onClick: () => {
              sound.playClick();
              onOpenNotifications();
            },
          },
          {
            id: "orders",
            label: "Заявки",
            icon: <Package className="w-[18px] h-[18px]" />,
            active: customerTab === "orders",
            onClick: () => {
              sound.playClick();
              setCustomerTab("orders");
            },
          },
          {
            id: "create",
            label: "Заказать",
            icon: <PlusCircle className="w-[18px] h-[18px]" />,
            active: customerTab === "create",
            accent: true,
            onClick: () => {
              sound.playClick();
              setCustomerTab("create");
            },
          },
          {
            id: "calc",
            label: "Расчёт",
            icon: <CalcIcon className="w-[18px] h-[18px]" />,
            active: customerTab === "calc",
            onClick: () => {
              sound.playClick();
              setCustomerTab("calc");
            },
          },
          {
            id: "profile",
            label: "Профиль",
            icon: <User className="w-[18px] h-[18px]" />,
            active: customerTab === "profile",
            onClick: () => {
              sound.playClick();
              setCustomerTab("profile");
            },
          },
        ]
      : [
          {
            id: "notifications",
            label: "События",
            icon: <Bell className="w-[18px] h-[18px]" />,
            active: false,
            badge: unreadCount,
            onClick: () => {
              sound.playClick();
              onOpenNotifications();
            },
          },
          {
            id: "catalog",
            label: "Биржа",
            icon: <Search className="w-[18px] h-[18px]" />,
            active: driverTab === "catalog",
            accent: true,
            onClick: () => {
              sound.playClick();
              setDriverTab("catalog");
            },
          },
          {
            id: "my_trips",
            label: "Мои рейсы",
            icon: <Truck className="w-[18px] h-[18px]" />,
            active: driverTab === "my_trips",
            onClick: () => {
              sound.playClick();
              setDriverTab("my_trips");
            },
          },
          {
            id: "profile",
            label: "Авто",
            icon: <Car className="w-[18px] h-[18px]" />,
            active: driverTab === "profile",
            onClick: () => {
              sound.playClick();
              setDriverTab("profile");
            },
          },
        ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 pointer-events-none">
      <div
        className={`pointer-events-auto mx-auto px-2 pt-1 pb-[max(10px,env(safe-area-inset-bottom))] ${
          variant === "telegram" ? "max-w-[480px]" : "max-w-3xl"
        }`}
      >
        <div
          className="rounded-3xl border shadow-[0_-8px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl flex items-stretch"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-color)",
          }}
        >
          {items.map((item) => {
            const isActive = item.active;
            return (
              <button
                key={item.id}
                onClick={item.onClick}
                className={`relative flex-1 min-w-0 flex flex-col items-center justify-center gap-1 py-2.5 transition-all active:scale-95 ${
                  isActive ? "" : "opacity-70 hover:opacity-100"
                }`}
                style={{
                  backgroundColor: isActive ? "var(--accent-glow)" : "transparent",
                  color: isActive ? "var(--accent)" : "var(--text-secondary)",
                }}
                title={item.label}
              >
                <span className="relative">
                  {item.icon}
                  {item.badge && item.badge > 0 ? (
                    <span
                      className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center text-white animate-pulse"
                      style={{ backgroundColor: "#ef4444" }}
                    >
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`text-[10px] leading-none whitespace-nowrap ${
                    isActive ? "font-black" : "font-semibold"
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-b-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                )}
                {item.accent && !isActive ? (
                  <span
                    className="absolute -top-1.5 right-[18%] w-1.5 h-1.5 rounded-full animate-ping"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
