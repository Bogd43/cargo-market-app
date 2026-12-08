"use client";

import React, { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { Loader2, Route as RouteIcon, MapPinOff, RefreshCw } from "lucide-react";

export interface RoutePoint {
  lat: number | null | undefined;
  lng: number | null | undefined;
}

interface RouteMapProps {
  shipmentId: number;
  origin: string;
  destination: string;
  originPoint: RoutePoint;
  destPoint: RoutePoint;
  height?: number;
  /** Если true — карта подгружает координаты через геокодер, когда их нет в БД */
  autoGeocode?: boolean;
  onGeocoded?: (point: { originLat: number; originLng: number; destLat: number; destLng: number }) => void;
}

interface RouteInfo {
  distanceKm: number;
  durationMin: number;
  geometry: [number, number][]; // [lat, lng]
  real: boolean;
}

function hasCoords(p: RoutePoint): p is { lat: number; lng: number } {
  return typeof p.lat === "number" && typeof p.lng === "number" && Number.isFinite(p.lat) && Number.isFinite(p.lng);
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function RouteMap({
  shipmentId,
  origin,
  destination,
  originPoint,
  destPoint,
  height = 240,
  autoGeocode = true,
  onGeocoded,
}: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const layerRef = useRef<import("leaflet").LayerGroup | null>(null);

  const [a, setA] = useState<RoutePoint>(originPoint);
  const [b, setB] = useState<RoutePoint>(destPoint);
  const [geocoding, setGeocoding] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [routing, setRouting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Синхронизация, если родитель обновил точки
  useEffect(() => setA(originPoint), [originPoint.lat, originPoint.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setB(destPoint), [destPoint.lat, destPoint.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  // 1. Геокодирование (если координат нет)
  useEffect(() => {
    if (!autoGeocode) return;
    if (hasCoords(a) && hasCoords(b)) return;
    let cancelled = false;
    setGeocoding(true);
    setGeoError("");
    fetch(`/api/shipments/${shipmentId}/geocode`, { method: "POST" })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (!data.success) throw new Error(data.error || "Не удалось определить адрес");
        const s = data.shipment;
        const next = {
          originLat: s.originLat as number,
          originLng: s.originLng as number,
          destLat: s.destLat as number,
          destLng: s.destLng as number,
        };
        setA({ lat: s.originLat, lng: s.originLng });
        setB({ lat: s.destLat, lng: s.destLng });
        if (!hasCoords({ lat: s.originLat, lng: s.originLng }) || !hasCoords({ lat: s.destLat, lng: s.destLng })) {
          setGeoError("Часть адресов не найдена на карте. Проверьте написание адреса.");
        }
        onGeocoded?.(next);
      })
      .catch((err: Error) => {
        if (!cancelled) setGeoError(err.message);
      })
      .finally(() => {
        if (!cancelled) setGeocoding(false);
      });
    return () => {
      cancelled = true;
    };
  }, [shipmentId, reloadKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Построение маршрута по дорогам (OSRM) — с запасом прямой линией
  useEffect(() => {
    if (!hasCoords(a) || !hasCoords(b)) {
      setRoute(null);
      return;
    }
    let cancelled = false;
    setRouting(true);
    const url = `https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`;
    fetch(url, { signal: AbortSignal.timeout(8000) })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const r = data?.routes?.[0];
        if (data?.code === "Ok" && r) {
          setRoute({
            distanceKm: Math.round(r.distance / 100) / 10,
            durationMin: Math.round(r.duration / 60),
            geometry: (r.geometry.coordinates as [number, number][]).map(([lng, lat]) => [lat, lng]),
            real: true,
          });
        } else {
          throw new Error("no route");
        }
      })
      .catch(() => {
        if (cancelled) return;
        const km = Math.round(haversineKm(a, b) * 10) / 10;
        setRoute({
          distanceKm: km,
          durationMin: Math.round((km / 60) * 60),
          geometry: [
            [a.lat, a.lng],
            [b.lat, b.lng],
          ],
          real: false,
        });
      })
      .finally(() => {
        if (!cancelled) setRouting(false);
      });
    return () => {
      cancelled = true;
    };
  }, [a.lat, a.lng, b.lat, b.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  // 3. Инициализация карты Leaflet (только в браузере)
  useEffect(() => {
    let disposed = false;
    (async () => {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (disposed || !containerRef.current) return;
      const map = L.map(containerRef.current, {
        zoomControl: true,
        attributionControl: true,
        scrollWheelZoom: false,
      }).setView([55.75, 37.62], 5);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      // Перерисовка после появления контейнера (важно внутри модалок/аккордеонов)
      setTimeout(() => map.invalidateSize(), 150);
    })();
    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // 4. Отрисовка маркеров А/Б и линии маршрута
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const map = mapRef.current;
      const layer = layerRef.current;
      if (!map || !layer) return;
      const L = (await import("leaflet")).default;
      if (cancelled) return;
      layer.clearLayers();

      const pinHtml = (letter: string, color: string) =>
        `<div style="width:30px;height:30px;border-radius:50%;background:${color};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:14px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.45)">${letter}</div>`;

      const bounds: [number, number][] = [];
      if (hasCoords(a)) {
        L.marker([a.lat, a.lng], {
          icon: L.divIcon({ className: "", html: pinHtml("А", "#10b981"), iconSize: [30, 30], iconAnchor: [15, 15] }),
        })
          .bindPopup(`<b>Точка А · погрузка</b><br/>${origin}`)
          .addTo(layer);
        bounds.push([a.lat, a.lng]);
      }
      if (hasCoords(b)) {
        L.marker([b.lat, b.lng], {
          icon: L.divIcon({ className: "", html: pinHtml("Б", "#f43f5e"), iconSize: [30, 30], iconAnchor: [15, 15] }),
        })
          .bindPopup(`<b>Точка Б · выгрузка</b><br/>${destination}`)
          .addTo(layer);
        bounds.push([b.lat, b.lng]);
      }
      if (route) {
        L.polyline(route.geometry, {
          color: route.real ? "#3b82f6" : "#94a3b8",
          weight: 5,
          opacity: 0.85,
          dashArray: route.real ? undefined : "8 8",
        }).addTo(layer);
      }
      if (bounds.length === 2) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      } else if (bounds.length === 1) {
        map.setView(bounds[0], 11);
      }
      setTimeout(() => map.invalidateSize(), 50);
    })();
    return () => {
      cancelled = true;
    };
  }, [a.lat, a.lng, b.lat, b.lng, route, origin, destination]);

  const ready = hasCoords(a) && hasCoords(b);

  return (
    <div className="rounded-2xl overflow-hidden border relative" style={{ borderColor: "var(--border-color)" }}>
      <div ref={containerRef} style={{ height, width: "100%", zIndex: 0 }} />

      {/* Overlay: статус */}
      {(geocoding || routing) && (
        <div className="absolute top-2 left-2 z-[500] px-2.5 py-1 rounded-lg bg-black/70 text-white text-[11px] font-semibold flex items-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          {geocoding ? "Определяем адреса на карте…" : "Строим маршрут…"}
        </div>
      )}

      {!geocoding && !ready && (
        <div
          className="absolute inset-0 z-[500] flex flex-col items-center justify-center gap-2 p-4 text-center"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <MapPinOff className="w-6 h-6 text-zinc-300" />
          <p className="text-xs text-zinc-200 max-w-xs">
            {geoError || "Координаты адресов ещё не определены."}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setReloadKey((k) => k + 1);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5"
            style={{ backgroundColor: "var(--accent)" }}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Повторить поиск
          </button>
        </div>
      )}

      {/* Итоги маршрута */}
      {ready && route && (
        <div
          className="flex items-center justify-between gap-2 px-3 py-2 text-xs border-t"
          style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
        >
          <span className="flex items-center gap-1.5 font-bold">
            <RouteIcon className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
            {route.distanceKm} км · ~{Math.floor(route.durationMin / 60)} ч {route.durationMin % 60} мин
          </span>
          <span className="text-[10px] text-zinc-400">
            {route.real ? "по дорогам (OSRM)" : "прямая линия (приблизительно)"}
          </span>
        </div>
      )}
    </div>
  );
}
