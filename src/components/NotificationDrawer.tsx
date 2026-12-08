"use client";

import React, { useState } from "react";
import { AppNotification } from "@/db/schema";
import { sound } from "@/utils/sound";
import {
  Bell,
  X,
  CheckCheck,
  Trash2,
  Package,
  Truck,
  Star,
  Info,
  Clock,
  Volume2,
  Sparkles,
} from "lucide-react";

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onMarkRead: (id: number) => void;
  onClear: () => void;
  onSimulateNotification: () => void;
  currentRole: "customer" | "driver";
}

export function NotificationDrawer({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onMarkRead,
  onClear,
  onSimulateNotification,
  currentRole,
}: NotificationDrawerProps) {
  const [filter, setFilter] = useState<"all" | "bid" | "status" | "order" | "review">("all");

  if (!isOpen) return null;

  const filtered = notifications.filter((n) => {
    if (filter === "all") return true;
    return n.type === filter;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: string) => {
    switch (type) {
      case "bid":
        return <Truck className="w-4 h-4 text-amber-400" />;
      case "status":
        return <Package className="w-4 h-4 text-emerald-400" />;
      case "order":
        return <Sparkles className="w-4 h-4 text-blue-400" />;
      case "review":
        return <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />;
      default:
        return <Info className="w-4 h-4 text-cyan-400" />;
    }
  };

  const formatTime = (dateInput: Date | string) => {
    try {
      const d = new Date(dateInput);
      return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "сейчас";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-md h-full flex flex-col shadow-2xl border-l animate-in slide-in-from-right duration-200"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-color)",
          color: "var(--text-primary)",
        }}
      >
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: "var(--border-color)" }}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl" style={{ backgroundColor: "var(--bg-card)", color: "var(--accent)" }}>
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">Центр уведомлений</h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold text-white bg-red-500 animate-pulse">
                    {unreadCount} новых
                  </span>
                )}
              </div>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                События для роли: {currentRole === "customer" ? "Заказчик" : "Водитель"}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-xl transition hover:opacity-80"
            style={{ backgroundColor: "var(--bg-card)" }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Controls */}
        <div
          className="p-3 border-b flex items-center justify-between gap-2 text-xs"
          style={{ borderColor: "var(--border-color)", backgroundColor: "var(--bg-card)" }}
        >
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sound.playClick();
                onMarkAllRead();
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold transition hover:opacity-80"
              style={{ borderColor: "var(--border-color)" }}
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
              Прочитать все
            </button>
            <button
              onClick={() => {
                sound.playClick();
                onClear();
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold transition hover:text-red-400"
              style={{ borderColor: "var(--border-color)" }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Очистить
            </button>
          </div>

          <button
            onClick={() => {
              sound.playNotification();
              onSimulateNotification();
            }}
            className="px-2.5 py-1.5 rounded-lg font-bold text-white shadow-sm flex items-center gap-1 hover:opacity-90"
            style={{ backgroundColor: "var(--accent)" }}
            title="Отправить симуляцию нового события"
          >
            <Sparkles className="w-3 h-3" />
            + Тест пуш
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 p-3 overflow-x-auto border-b" style={{ borderColor: "var(--border-color)" }}>
          {[
            { id: "all", label: "Все" },
            { id: "bid", label: "Ставки" },
            { id: "status", label: "Статусы" },
            { id: "order", label: "Грузы" },
            { id: "review", label: "Отзывы" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                sound.playClick();
                setFilter(tab.id as typeof filter);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                filter === tab.id ? "text-white" : "hover:opacity-75"
              }`}
              style={{
                backgroundColor: filter === tab.id ? "var(--accent)" : "var(--bg-card)",
                color: filter === tab.id ? "#ffffff" : "var(--text-secondary)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6" style={{ color: "var(--text-secondary)" }}>
              <div className="p-4 rounded-2xl mb-3" style={{ backgroundColor: "var(--bg-card)" }}>
                <Bell className="w-8 h-8 opacity-40" />
              </div>
              <p className="font-semibold text-sm">Уведомлений пока нет</p>
              <p className="text-xs opacity-75 mt-1">Новые заявки, ставки и обновления статусов появятся здесь</p>
              <button
                onClick={onSimulateNotification}
                className="mt-4 px-4 py-2 rounded-xl text-xs font-bold text-white shadow"
                style={{ backgroundColor: "var(--accent)" }}
              >
                Создать тестовое событие
              </button>
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  if (!n.isRead) onMarkRead(n.id);
                }}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                  !n.isRead ? "border-amber-500/50" : "hover:opacity-90"
                }`}
                style={{
                  backgroundColor: !n.isRead ? "var(--bg-card-hover)" : "var(--bg-card)",
                  borderColor: !n.isRead ? "var(--accent)" : "var(--border-color)",
                }}
              >
                {!n.isRead && (
                  <span
                    className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full animate-ping"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                )}
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl mt-0.5" style={{ backgroundColor: "var(--bg-surface)" }}>
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <h4 className="text-xs font-bold truncate">{n.title}</h4>
                      <span className="text-[10px] whitespace-nowrap flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                        <Clock className="w-3 h-3" />
                        {formatTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {n.message}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t text-center text-xs" style={{ borderColor: "var(--border-color)", color: "var(--text-muted)" }}>
          Cargo Market Live Notifications · Web Audio API & DB Sync
        </div>
      </div>
    </div>
  );
}
