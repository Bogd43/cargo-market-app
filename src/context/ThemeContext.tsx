"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { sound } from "@/utils/sound";

export type ThemeId =
  | "dark-cargo"
  | "daylight"
  | "cyber-neon"
  | "emerald-fleet"
  | "sunset-cargo"
  | "monochrome-oled";

export type AccentId = "orange" | "blue" | "emerald" | "purple" | "ruby" | "amber";
export type DensityId = "compact" | "comfortable" | "spacious";
export type ViewMode = "desktop" | "telegram";

interface ThemeContextType {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  accent: AccentId;
  setAccent: (a: AccentId) => void;
  density: DensityId;
  setDensity: (d: DensityId) => void;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  soundEnabled: boolean;
  setSoundEnabled: (s: boolean) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const ACCENT_COLORS: Record<AccentId, { hex: string; hover: string; glow: string }> = {
  orange: { hex: "#ff8a1e", hover: "#f97316", glow: "rgba(255, 138, 30, 0.25)" },
  blue: { hex: "#3b82f6", hover: "#2563eb", glow: "rgba(59, 130, 246, 0.3)" },
  emerald: { hex: "#10b981", hover: "#059669", glow: "rgba(16, 185, 129, 0.3)" },
  purple: { hex: "#8b5cf6", hover: "#7c3aed", glow: "rgba(139, 92, 246, 0.3)" },
  ruby: { hex: "#f43f5e", hover: "#e11d48", glow: "rgba(244, 63, 94, 0.3)" },
  amber: { hex: "#f59e0b", hover: "#d97706", glow: "rgba(245, 158, 11, 0.3)" },
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>("dark-cargo");
  const [accent, setAccentState] = useState<AccentId>("orange");
  const [density, setDensityState] = useState<DensityId>("comfortable");
  const [viewMode, setViewModeState] = useState<ViewMode>("desktop");
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    try {
      const savedTheme = localStorage.getItem("cm_desktop_theme") as ThemeId;
      if (savedTheme) setThemeState(savedTheme);

      const savedAccent = localStorage.getItem("cm_accent") as AccentId;
      if (savedAccent) setAccentState(savedAccent);

      const savedDensity = localStorage.getItem("cm_density") as DensityId;
      if (savedDensity) setDensityState(savedDensity);

      const savedViewMode = localStorage.getItem("cm_view_mode") as ViewMode;
      if (savedViewMode) setViewModeState(savedViewMode);

      const savedSound = localStorage.getItem("cm_sound_enabled");
      if (savedSound !== null) {
        const val = savedSound === "true";
        setSoundEnabledState(val);
        sound.enabled = val;
      }
    } catch {
      // storage error
    }
  }, []);

  const setTheme = (t: ThemeId) => {
    setThemeState(t);
    sound.playClick();
    try {
      localStorage.setItem("cm_desktop_theme", t);
    } catch {}
  };

  const setAccent = (a: AccentId) => {
    setAccentState(a);
    sound.playClick();
    try {
      localStorage.setItem("cm_accent", a);
    } catch {}
  };

  const setDensity = (d: DensityId) => {
    setDensityState(d);
    sound.playClick();
    try {
      localStorage.setItem("cm_density", d);
    } catch {}
  };

  const setViewMode = (v: ViewMode) => {
    setViewModeState(v);
    sound.playClick();
    try {
      localStorage.setItem("cm_view_mode", v);
    } catch {}
  };

  const setSoundEnabled = (s: boolean) => {
    setSoundEnabledState(s);
    sound.enabled = s;
    if (s) sound.playClick();
    try {
      localStorage.setItem("cm_sound_enabled", String(s));
    } catch {}
  };

  // Apply theme classes and css variables to root
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.classList.remove(
      "theme-light",
      "theme-cyber",
      "theme-emerald",
      "theme-sunset",
      "theme-oled"
    );

    if (theme === "daylight") root.classList.add("theme-light");
    else if (theme === "cyber-neon") root.classList.add("theme-cyber");
    else if (theme === "emerald-fleet") root.classList.add("theme-emerald");
    else if (theme === "sunset-cargo") root.classList.add("theme-sunset");
    else if (theme === "monochrome-oled") root.classList.add("theme-oled");

    // Apply custom accent variables
    const acc = ACCENT_COLORS[accent] || ACCENT_COLORS.orange;
    root.style.setProperty("--accent", acc.hex);
    root.style.setProperty("--accent-hover", acc.hover);
    root.style.setProperty("--accent-glow", acc.glow);
  }, [theme, accent, mounted]);

  return (
    <ThemeContext.Provider
      value={{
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
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
