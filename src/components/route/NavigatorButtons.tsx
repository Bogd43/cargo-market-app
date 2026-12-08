"use client";

import React from "react";
import { sound } from "@/utils/sound";
import { Navigation, Map as MapIcon, ExternalLink } from "lucide-react";

export interface NavPoint {
  lat: number | null | undefined;
  lng: number | null | undefined;
  label: string;
}

interface NavigatorButtonsProps {
  from: NavPoint; // точка А
  to: NavPoint; // точка Б
  compact?: boolean;
}

const hasCoords = (p: NavPoint) =>
  typeof p.lat === "number" && typeof p.lng === "number" && Number.isFinite(p.lat) && Number.isFinite(p.lng);

/** Яндекс Карты: построение маршрута А → Б на веб-версии (работает везде) */
export function yandexMapsRouteUrl(from: NavPoint, to: NavPoint) {
  return `https://yandex.ru/maps/?rtext=${from.lat},${from.lng}~${to.lat},${to.lng}&rtt=auto`;
}

/** Google Maps: маршрут на автомобиле А → Б (в приложении на телефоне открывается сразу) */
export function googleMapsRouteUrl(from: NavPoint, to: NavPoint) {
  return `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${to.lat},${to.lng}&travelmode=driving`;
}

/** Схема приложения Яндекс Навигатора (iOS/Android) */
export function yandexNaviDeepLink(from: NavPoint, to: NavPoint) {
  return `yandexnavi://build_route_on_map?lat_from=${from.lat}&lon_from=${from.lng}&lat_to=${to.lat}&lon_to=${to.lng}`;
}

export function NavigatorButtons({ from, to, compact = false }: NavigatorButtonsProps) {
  const ready = hasCoords(from) && hasCoords(to);

  const openNaviApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!ready) return;
    sound.playClick();
    const webFallback = yandexMapsRouteUrl(from, to);
    // Пытаемся открыть приложение; если его нет — через секунду откроем веб-версию
    const started = Date.now();
    window.location.href = yandexNaviDeepLink(from, to);
    setTimeout(() => {
      if (Date.now() - started < 1600 && document.visibilityState === "visible") {
        window.open(webFallback, "_blank", "noopener,noreferrer");
      }
    }, 1200);
  };

  const openWeb = (url: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playClick();
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const btnBase =
    "flex items-center justify-center gap-1.5 rounded-xl font-bold transition active:scale-95 hover:opacity-90 disabled:opacity-40";
  const size = compact ? "py-2 px-2 text-[11px]" : "py-2.5 px-3 text-xs";

  return (
    <div className="space-y-2">
      <div className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 flex items-center gap-1">
        <Navigation className="w-3 h-3" /> Перенести маршрут в навигатор
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={!ready}
          onClick={openNaviApp}
          className={`${btnBase} ${size} text-white shadow`}
          style={{ backgroundColor: "#fc3f1d" }}
          title="Открыть маршрут в приложении Яндекс Навигатор"
        >
          <Navigation className="w-3.5 h-3.5" /> Яндекс Нав.
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={openWeb(yandexMapsRouteUrl(from, to))}
          className={`${btnBase} ${size} text-white shadow`}
          style={{ backgroundColor: "#ffcc00", color: "#1a1a1a" }}
          title="Открыть маршрут в Яндекс Картах"
        >
          <MapIcon className="w-3.5 h-3.5" /> Яндекс Карты
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={openWeb(googleMapsRouteUrl(from, to))}
          className={`${btnBase} ${size} text-white shadow`}
          style={{ backgroundColor: "#1a73e8" }}
          title="Открыть маршрут в Google Maps"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Google Maps
        </button>
      </div>
      {!ready && (
        <p className="text-[10px] text-zinc-400">Маршрут станет доступен, когда адреса будут определены на карте.</p>
      )}
    </div>
  );
}
