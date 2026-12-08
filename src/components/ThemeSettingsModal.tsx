"use client";

import React from "react";
import { useTheme, ThemeId, AccentId, DensityId, ViewMode } from "@/context/ThemeContext";
import { sound } from "@/utils/sound";
import {
  X,
  Palette,
  Monitor,
  Smartphone,
  Volume2,
  VolumeX,
  Sparkles,
  Sliders,
  Check,
  Moon,
  Sun,
  ShieldCheck,
  Zap,
} from "lucide-react";

const THEMES: { id: ThemeId; title: string; subtitle: string; bg: string; border: string; accent: string; icon: React.ReactNode }[] = [
  {
    id: "dark-cargo",
    title: "Тёмная логистика",
    subtitle: "Классический тёмный индиго",
    bg: "#0b1120",
    border: "#2b3e61",
    accent: "#ff8a1e",
    icon: <Moon className="w-4 h-4 text-amber-400" />,
  },
  {
    id: "daylight",
    title: "Светлый терминал",
    subtitle: "Чистый дневной свет",
    bg: "#f1f5f9",
    border: "#cbd5e1",
    accent: "#ea580c",
    icon: <Sun className="w-4 h-4 text-orange-500" />,
  },
  {
    id: "cyber-neon",
    title: "Кибер Неон",
    subtitle: "Глубокий космос и циан",
    bg: "#060913",
    border: "#1e3a6a",
    accent: "#06b6d4",
    icon: <Zap className="w-4 h-4 text-cyan-400" />,
  },
  {
    id: "emerald-fleet",
    title: "Изумрудный флот",
    subtitle: "Глубокая хвоя и мята",
    bg: "#081611",
    border: "#265545",
    accent: "#10b981",
    icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
  },
  {
    id: "sunset-cargo",
    title: "Закатный экспресс",
    subtitle: "Тёплый янтарь и медь",
    bg: "#190e0e",
    border: "#582b2b",
    accent: "#f43f5e",
    icon: <Sparkles className="w-4 h-4 text-rose-400" />,
  },
  {
    id: "monochrome-oled",
    title: "OLED Чёрный",
    subtitle: "Абсолютный контраст",
    bg: "#000000",
    border: "#2e2e2e",
    accent: "#ff8a1e",
    icon: <Moon className="w-4 h-4 text-zinc-400" />,
  },
];

const ACCENTS: { id: AccentId; label: string; color: string }[] = [
  { id: "orange", label: "Карго Оранж", color: "#ff8a1e" },
  { id: "blue", label: "Синий флот", color: "#3b82f6" },
  { id: "emerald", label: "Изумруд", color: "#10b981" },
  { id: "purple", label: "Фиолетовый", color: "#8b5cf6" },
  { id: "ruby", label: "Рубин", color: "#f43f5e" },
  { id: "amber", label: "Золотой янтарь", color: "#f59e0b" },
];

export function ThemeSettingsModal() {
  const {
    theme,
    setTheme,
    accent,
    setAccent,
    density,
    setDensity,
    viewMode,
    setViewMode,
    soundEnabled,
    setSoundEnabled,
    isSettingsOpen,
    setIsSettingsOpen,
  } = useTheme();

  if (!isSettingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 shadow-2xl border transition-all"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-color)",
          color: "var(--text-primary)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b" style={{ borderColor: "var(--border-color)" }}>
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: "var(--bg-card)", color: "var(--accent)" }}
            >
              <Palette className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Настройки рабочего стола</h2>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Персонализация цветовой схемы, плотности и звука
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              setIsSettingsOpen(false);
            }}
            className="p-2 rounded-xl transition hover:opacity-80"
            style={{ backgroundColor: "var(--bg-card)" }}
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Themes */}
        <div className="mb-6">
          <label className="text-xs font-semibold uppercase tracking-wider block mb-3" style={{ color: "var(--text-muted)" }}>
            🎨 Тема оформления
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {THEMES.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`p-3 rounded-2xl text-left border transition-all relative flex flex-col justify-between ${
                    active ? "ring-2 scale-[1.02]" : "hover:opacity-90"
                  }`}
                  style={{
                    backgroundColor: t.bg,
                    borderColor: active ? "var(--accent)" : t.border,
                    color: t.id === "daylight" ? "#0f172a" : "#f8fafc",
                    boxShadow: active ? "0 4px 18px var(--accent-glow)" : "none",
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="p-1 rounded-lg bg-black/20">{t.icon}</span>
                    {active && (
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-white"
                        style={{ backgroundColor: "var(--accent)" }}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-sm leading-snug">{t.title}</div>
                    <div className="text-[11px] opacity-70 mt-0.5">{t.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Accent Color */}
        <div className="mb-6">
          <label className="text-xs font-semibold uppercase tracking-wider block mb-3" style={{ color: "var(--text-muted)" }}>
            ⚡ Акцентный цвет
          </label>
          <div className="flex flex-wrap gap-2.5">
            {ACCENTS.map((a) => {
              const active = accent === a.id;
              return (
                <button
                  key={a.id}
                  onClick={() => setAccent(a.id)}
                  className={`px-3.5 py-2 rounded-xl flex items-center gap-2 border text-xs font-semibold transition-all ${
                    active ? "ring-2 scale-105" : "hover:opacity-80"
                  }`}
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: active ? a.color : "var(--border-color)",
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shadow-sm"
                    style={{ backgroundColor: a.color }}
                  />
                  <span>{a.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: View Mode */}
        <div className="mb-6">
          <label className="text-xs font-semibold uppercase tracking-wider block mb-3" style={{ color: "var(--text-muted)" }}>
            🖥️ Режим отображения
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setViewMode("desktop")}
              className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                viewMode === "desktop" ? "ring-2" : "hover:opacity-80"
              }`}
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: viewMode === "desktop" ? "var(--accent)" : "var(--border-color)",
              }}
            >
              <div
                className="p-2 rounded-xl"
                style={{
                  backgroundColor: viewMode === "desktop" ? "var(--accent)" : "var(--bg-surface)",
                  color: viewMode === "desktop" ? "#fff" : "var(--text-primary)",
                }}
              >
                <Monitor className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm">Рабочий стол</div>
                <div className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  Широкий экран, таблицы и терминал
                </div>
              </div>
            </button>

            <button
              onClick={() => setViewMode("telegram")}
              className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                viewMode === "telegram" ? "ring-2" : "hover:opacity-80"
              }`}
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: viewMode === "telegram" ? "var(--accent)" : "var(--border-color)",
              }}
            >
              <div
                className="p-2 rounded-xl"
                style={{
                  backgroundColor: viewMode === "telegram" ? "var(--accent)" : "var(--bg-surface)",
                  color: viewMode === "telegram" ? "#fff" : "var(--text-primary)",
                }}
              >
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm">Telegram Mini App</div>
                <div className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  Мобильный фрейм 480px как в Telegram
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Section 4: Density & Sound */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t" style={{ borderColor: "var(--border-color)" }}>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: "var(--text-muted)" }}>
              <Sliders className="w-3.5 h-3.5 inline mr-1" /> Плотность интерфейса
            </label>
            <div className="flex gap-1.5 p-1 rounded-xl" style={{ backgroundColor: "var(--bg-card)" }}>
              {(["compact", "comfortable", "spacious"] as DensityId[]).map((d) => (
                <button
                  key={d}
                  onClick={() => setDensity(d)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg capitalize transition ${
                    density === d ? "text-white shadow" : "hover:opacity-75"
                  }`}
                  style={{
                    backgroundColor: density === d ? "var(--accent)" : "transparent",
                    color: density === d ? "#ffffff" : "var(--text-secondary)",
                  }}
                >
                  {d === "compact" ? "Компакт" : d === "comfortable" ? "Норма" : "Простор"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: "var(--text-muted)" }}>
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 inline mr-1 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 inline mr-1 text-red-400" />}{" "}
              Звуковые эффекты
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="flex-1 py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-color)",
                }}
              >
                {soundEnabled ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Звук включён
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 rounded-full bg-zinc-500" />
                    Без звука
                  </>
                )}
              </button>
              {soundEnabled && (
                <button
                  onClick={() => sound.playNotification()}
                  className="py-2 px-3 rounded-xl text-xs font-semibold transition hover:opacity-80"
                  style={{ backgroundColor: "var(--accent)", color: "#fff" }}
                  title="Тест звукового уведомления"
                >
                  Тест 🔔
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 flex items-center justify-end border-t" style={{ borderColor: "var(--border-color)" }}>
          <button
            onClick={() => {
              sound.playClick();
              setIsSettingsOpen(false);
            }}
            className="px-5 py-2.5 rounded-xl font-bold text-sm text-white shadow-lg transition hover:opacity-90 active:scale-95"
            style={{ backgroundColor: "var(--accent)" }}
          >
            Применить и закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
