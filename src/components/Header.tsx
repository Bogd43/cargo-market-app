"use client";

import React from "react";
import { useTheme } from "@/context/ThemeContext";
import { sound } from "@/utils/sound";
import {
  Truck,
  Package,
  Bell,
  Settings,
  ArrowRightLeft,
  Volume2,
  VolumeX,
  ShieldCheck,
  User,
} from "lucide-react";

interface HeaderProps {
  currentRole: "customer" | "driver";
  onSwitchRole: () => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  activeTab: string;
}

export function Header({
  currentRole,
  onSwitchRole,
  unreadCount,
  onOpenNotifications,
  onOpenProfile,
}: HeaderProps) {
  const { soundEnabled, setSoundEnabled, setIsSettingsOpen } = useTheme();

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-md border-b transition-colors px-4 py-3"
      style={{
        backgroundColor: "rgba(var(--bg-surface-rgb, 19, 29, 51), 0.88)",
        borderColor: "var(--border-color)",
      }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg font-black text-xl text-white transition-transform hover:scale-105"
            style={{ backgroundColor: "var(--accent)" }}
          >
            {currentRole === "driver" ? <Truck className="w-5 h-5" /> : <Package className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight">
                CARGO <span style={{ color: "var(--accent)" }}>MARKET</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3" /> v2.5 PRO
              </span>
            </div>
            <p className="text-[11px] leading-none" style={{ color: "var(--text-secondary)" }}>
              {currentRole === "customer" ? "Кабинет заказчика грузов" : "Кабинет перевозчика и водителя"}
            </p>
          </div>
        </div>

        {/* Action Controls & Role Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Quick Role Switcher Button */}
          <button
            onClick={() => {
              sound.playClick();
              onSwitchRole();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold border transition-all active:scale-95 shadow-sm"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--accent)",
              color: "var(--text-primary)",
            }}
            title="Переключить режим между Заказчиком и Перевозчиком"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
            <span className="hidden xs:inline text-[11px] text-zinc-400">Роль:</span>
            <span className="font-extrabold" style={{ color: "var(--accent)" }}>
              {currentRole === "customer" ? "Заказчик" : "Водитель"}
            </span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 sm:p-2.5 rounded-xl border transition hover:opacity-85"
            style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            title={soundEnabled ? "Звук включён" : "Звук отключён"}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-zinc-400" />
            )}
          </button>

          {/* Notification Bell */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenNotifications();
            }}
            className="relative p-2 sm:p-2.5 rounded-xl border transition hover:opacity-85"
            style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            title="Уведомления"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center animate-bounce shadow">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Desktop Theme Settings Modal Trigger */}
          <button
            onClick={() => {
              sound.playClick();
              setIsSettingsOpen(true);
            }}
            className="p-2 sm:p-2.5 rounded-xl border transition hover:opacity-85"
            style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            title="Настройки тем рабочего стола"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* User Profile Avatar Trigger */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenProfile();
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl border flex items-center justify-center text-sm font-bold shadow-inner transition hover:scale-105"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-color)",
              color: "var(--accent)",
            }}
            title="Мой профиль"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
