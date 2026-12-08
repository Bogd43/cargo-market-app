"use client";

import React, { useState } from "react";
import { Shipment, Offer, Review } from "@/db/schema";
import { sound } from "@/utils/sound";
import { DriverProfileSection } from "./profile/DriverProfileSection";
import { RouteMap } from "./route/RouteMap";
import { NavigatorButtons } from "./route/NavigatorButtons";
import {
  Truck,
  Search,
  Filter,
  Star,
  MapPin,
  Calendar,
  Clock,
  Phone,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Download,
  ArrowRight,
  Sparkles,
  UserCheck,
  Car,
  Navigation,
  Scale,
  CreditCard,
  FileText,
  Package,
} from "lucide-react";

interface DriverDashboardProps {
  shipments: Shipment[];
  myOffers: Offer[];
  driverProfile: {
    id?: number;
    name: string;
    phone: string;
    email?: string;
    managerName?: string;
    managerPhone?: string;
    vehicleModel?: string;
    vehiclePlate?: string;
    vehicleColor?: string;
    vehicleType?: string;
    vehicleCapacity?: number;
    vehicleDimensions?: string;
    vehicleVolume?: number;
    rating: number;
    reviewsCount: number;
    isVerified: boolean;
    statusNote?: string;
  };
  onSaveProfile: (data: Record<string, unknown>) => Promise<void>;
  onOpenShipmentDetails: (shipment: Shipment) => void;
  onOpenOfferModal: (shipment: Shipment) => void;
  onUpdateShipmentStatus: (shipmentId: number, status: string, step: number, note?: string) => Promise<void>;
  onOpenReviewModal: (shipmentId: number, customerName: string) => void;
  reviews: Review[];
  activeTab: "catalog" | "my_trips" | "profile";
  setActiveTab: (tab: "catalog" | "my_trips" | "profile") => void;
}

export function DriverDashboard({
  shipments,
  myOffers,
  driverProfile,
  onSaveProfile,
  onOpenShipmentDetails,
  onOpenOfferModal,
  onUpdateShipmentStatus,
  onOpenReviewModal,
  reviews,
  activeTab,
  setActiveTab,
}: DriverDashboardProps) {
  // Catalog Search Filters
  const [filterOrigin, setFilterOrigin] = useState("");
  const [filterDestination, setFilterDestination] = useState("");
  const [filterMaxWeight, setFilterMaxWeight] = useState<number | "">("");
  const [filterBodyType, setFilterBodyType] = useState("all");
  const [filterOnlyFittingCar, setFilterOnlyFittingCar] = useState(false);
  const [filterSort, setFilterSort] = useState<"newest" | "priceDesc" | "priceAsc" | "weight">("newest");

  // Какая карточка сейчас развёрнута с картой маршрута (одна за раз)
  const [openRouteId, setOpenRouteId] = useState<number | null>(null);

  // Driver Profile Form State
  const [profName, setProfName] = useState(driverProfile.name || "Богдан Ермаков");
  const [profPhone, setProfPhone] = useState(driverProfile.phone || "+7 (916) 777-33-22");
  const [profManager, setProfManager] = useState(driverProfile.managerName || "Диспетчер Андрей");
  const [profManagerPhone, setProfManagerPhone] = useState(driverProfile.managerPhone || "+7 (916) 555-44-33");
  const [vehicleModel, setVehicleModel] = useState(driverProfile.vehicleModel || "Mercedes-Benz Vito Long");
  const [vehiclePlate, setVehiclePlate] = useState(driverProfile.vehiclePlate || "А777СК 777");
  const [vehicleColor, setVehicleColor] = useState(driverProfile.vehicleColor || "Белый");
  const [vehicleType, setVehicleType] = useState(driverProfile.vehicleType || "Фургон");
  const [vehicleCapacity, setVehicleCapacity] = useState<number>(driverProfile.vehicleCapacity || 1200);
  const [vehicleDimensions, setVehicleDimensions] = useState(driverProfile.vehicleDimensions || "280 × 165 × 135");
  const [vehicleVolume, setVehicleVolume] = useState<number>(driverProfile.vehicleVolume || 6.2);
  const [statusNote, setStatusNote] = useState(driverProfile.statusNote || "На линии в Москве, готов к срочной погрузке");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const driverMaxCapacity = Number(driverProfile.vehicleCapacity || vehicleCapacity || 1500);

  // Catalog filtering
  const availableShipments = shipments.filter((s) => {
    if (s.status !== "open") return false;
    if (filterOrigin && !s.origin.toLowerCase().includes(filterOrigin.toLowerCase())) return false;
    if (filterDestination && !s.destination.toLowerCase().includes(filterDestination.toLowerCase())) return false;
    if (filterMaxWeight && s.weight > Number(filterMaxWeight)) return false;
    if (filterOnlyFittingCar && s.weight > driverMaxCapacity) return false;
    if (filterBodyType !== "all" && s.bodyType !== filterBodyType) return false;
    return true;
  });

  if (filterSort === "priceDesc") {
    availableShipments.sort((a, b) => b.price - a.price);
  } else if (filterSort === "priceAsc") {
    availableShipments.sort((a, b) => a.price - b.price);
  } else if (filterSort === "weight") {
    availableShipments.sort((a, b) => a.weight - b.weight);
  }

  // Active trips assigned to this driver
  const assignedShipments = shipments.filter(
    (s) => s.selectedDriverPhone === driverProfile.phone || (myOffers.some((o) => o.shipmentId === s.id && o.status === "accepted"))
  );

  const handleSaveProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage("");
    try {
      await onSaveProfile({
        id: driverProfile.id,
        role: "driver",
        name: profName,
        phone: profPhone,
        managerName: profManager,
        managerPhone: profManagerPhone,
        vehicleModel,
        vehiclePlate,
        vehicleColor,
        vehicleType,
        vehicleCapacity: Number(vehicleCapacity),
        vehicleDimensions,
        vehicleVolume: Number(vehicleVolume),
        statusNote,
      });
      sound.playSuccess();
      setProfileMessage("✅ Данные водителя и автомобиля сохранены!");
      setTimeout(() => setProfileMessage(""), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Ошибка сохранения";
      setProfileMessage("⚠️ " + msg);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleExportBackup = () => {
    const data = {
      profile: driverProfile,
      offers: myOffers,
      reviews,
      timestamp: new Date().toISOString(),
      version: "2.5-cargo-market-driver",
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cargo-market-driver-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    sound.playSuccess();
  };

  return (
    <div className="space-y-6">
      {/* Driver Hero Banner */}
      <div
        className="tg-hero-pad p-5 sm:p-6 rounded-3xl border shadow-xl relative overflow-hidden transition-all"
        style={{
          background: "linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-card) 100%)",
          borderColor: "var(--border-color)",
        }}
      >
        <div className="max-w-2xl relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-bold px-3 py-1 rounded-full text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> На линии
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full text-zinc-300 bg-black/20 flex items-center gap-1">
              <Car className="w-3.5 h-3.5 text-amber-400" />
              {driverProfile.vehicleModel || vehicleModel} ({driverProfile.vehiclePlate || vehiclePlate}) · до {driverMaxCapacity} кг
            </span>
            <span className="text-xs font-bold px-2 py-1 rounded-full text-yellow-400 bg-yellow-500/10 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-yellow-400" /> {driverProfile.rating || 4.95}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mb-2">
            Биржа заказов для перевозчика
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 mb-5 leading-relaxed">
            Откликайтесь на подходящие грузы, предлагайте свою цену и управляйте статусом доставки прямо в приложении.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab("catalog");
              }}
              className="px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-lg flex items-center gap-2 transition hover:opacity-90 active:scale-95"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <Search className="w-4 h-4" /> Найти груз ({availableShipments.length} доступно)
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab("my_trips");
              }}
              className="px-4 py-2.5 rounded-xl font-bold text-xs border transition hover:opacity-85"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            >
              <Truck className="w-4 h-4 inline mr-1 text-emerald-400" />
              Мои рейсы ({assignedShipments.length})
            </button>
          </div>
        </div>

        {/* Decorative truck icon */}
        <div className="absolute -right-6 -bottom-6 opacity-10 text-9xl pointer-events-none select-none">
          🚚
        </div>
      </div>

      {/* Navigation Pills */}
      <div className="desktop-only flex gap-2 p-1.5 rounded-2xl border overflow-x-auto" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
        {[
          { id: "catalog", label: "Биржа грузов", icon: <Search className="w-4 h-4" />, count: availableShipments.length },
          { id: "my_trips", label: "Мои рейсы и отклики", icon: <Truck className="w-4 h-4" />, count: myOffers.length },
          { id: "profile", label: "Профиль и автомобиль", icon: <Car className="w-4 h-4" /> },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                sound.playClick();
                setActiveTab(tab.id as typeof activeTab);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                active ? "text-white shadow" : "hover:opacity-80"
              }`}
              style={{
                backgroundColor: active ? "var(--accent)" : "transparent",
                color: active ? "#ffffff" : "var(--text-secondary)",
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${active ? "bg-black/20" : "bg-black/10 text-zinc-400"}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Freight Catalog (Биржа грузов) */}
      {activeTab === "catalog" && (
        <div className="space-y-4">
          {/* Search & Filter Panel */}
          <div
            className="p-4 rounded-3xl border shadow-lg space-y-3"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-amber-400" /> Фильтры поиска грузов
              </span>
              <button
                onClick={() => {
                  setFilterOrigin("");
                  setFilterDestination("");
                  setFilterMaxWeight("");
                  setFilterBodyType("all");
                  setFilterOnlyFittingCar(false);
                  setFilterSort("newest");
                }}
                className="text-xs text-zinc-400 hover:text-white underline"
              >
                Сбросить фильтры
              </button>
            </div>

            <div className="tg-filters-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                placeholder="Город отправления (напр. Москва)"
                value={filterOrigin}
                onChange={(e) => setFilterOrigin(e.target.value)}
                className="px-3.5 py-2 rounded-xl border text-xs outline-none"
                style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
              />

              <input
                type="text"
                placeholder="Город назначения (напр. Санкт-Петербург)"
                value={filterDestination}
                onChange={(e) => setFilterDestination(e.target.value)}
                className="px-3.5 py-2 rounded-xl border text-xs outline-none"
                style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
              />

              <select
                value={filterBodyType}
                onChange={(e) => setFilterBodyType(e.target.value)}
                className="px-3 py-2 rounded-xl border text-xs outline-none"
                style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
              >
                <option value="all">Все типы кузова</option>
                <option value="Фургон">Фургон</option>
                <option value="Тент">Тент</option>
                <option value="Изотерм">Изотерм</option>
                <option value="Рефрижератор">Рефрижератор</option>
                <option value="Бортовой">Бортовой</option>
              </select>

              <select
                value={filterSort}
                onChange={(e) => setFilterSort(e.target.value as typeof filterSort)}
                className="px-3 py-2 rounded-xl border text-xs outline-none"
                style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
              >
                <option value="newest">Сначала новые</option>
                <option value="priceDesc">Сначала дороже</option>
                <option value="priceAsc">Сначала дешевле</option>
                <option value="weight">По весу</option>
              </select>
            </div>

            {/* Quick fit checkbox */}
            <div className="flex items-center gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={filterOnlyFittingCar}
                  onChange={(e) => setFilterOnlyFittingCar(e.target.checked)}
                  className="rounded"
                />
                <span className="font-semibold text-emerald-400">
                  🎯 Только подходящие под мой автомобиль (до {driverMaxCapacity} кг)
                </span>
              </label>
            </div>
          </div>

          {/* Catalog Cards */}
          {availableShipments.length === 0 ? (
            <div
              className="p-10 rounded-3xl border text-center space-y-3"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
            >
              <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-black/20 text-2xl">
                🔎
              </div>
              <h3 className="font-bold text-base">Грузов по заданным фильтрам не найдено</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Попробуйте сбросить фильтры поиска или расширить радиус доставки.
              </p>
            </div>
          ) : (
            <div className="orders-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableShipments.map((s) => {
                const fitsCar = s.weight <= driverMaxCapacity;
                const myOffer = myOffers.find((o) => o.shipmentId === s.id);
                const alreadyBid = Boolean(myOffer);
                const ratePerKm = s.distance > 0 ? Math.round(s.price / s.distance) : null;

                return (
                  <article
                    key={s.id}
                    onClick={() => {
                      sound.playClick();
                      onOpenShipmentDetails(s);
                    }}
                    className="p-4 sm:p-5 rounded-3xl border transition-all hover:border-[var(--accent)] cursor-pointer shadow-lg flex flex-col justify-between gap-3.5 overflow-hidden"
                    style={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: alreadyBid ? "#3b82f6" : "var(--border-color)",
                    }}
                  >
                    <div className="space-y-3">
                      {/* 1. Header: Order ID + Date & Price */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg"
                              style={{ backgroundColor: "var(--bg-card)", color: "var(--accent)" }}
                            >
                              Заявка #{s.id}
                            </span>
                            <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {s.pickupDate} · {s.pickupTime}
                            </span>
                          </div>
                          <h3 className="font-extrabold text-[15px] sm:text-base leading-snug break-words">
                            {s.cargo}
                          </h3>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-lg sm:text-xl font-black text-emerald-400 leading-none">
                            {s.price.toLocaleString("ru-RU")} ₽
                          </div>
                          {ratePerKm !== null && (
                            <div className="text-[10px] font-semibold text-zinc-400 mt-1">
                              ~{ratePerKm} ₽/км
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 2. Dedicated Full-Width Compatibility & Bid Status Bar (never overflows) */}
                      <div className="space-y-1.5">
                        <div
                          className={`w-full px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                            fitsCar
                              ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                              : "bg-red-500/10 border-red-500/25 text-red-400"
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            {fitsCar ? (
                              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="truncate">
                              {fitsCar ? "Подходит под ваш авто" : "Превышает грузоподъёмность"}
                            </span>
                          </span>
                          <span className="text-[11px] font-bold shrink-0">
                            {s.weight} / {driverMaxCapacity} кг
                          </span>
                        </div>

                        {alreadyBid && myOffer && (
                          <div className="w-full px-3 py-1.5 rounded-xl border bg-blue-500/10 border-blue-500/30 text-blue-300 text-xs font-semibold flex items-center justify-between gap-2">
                            <span className="truncate">🤝 Ваша ставка отправлена</span>
                            <span className="font-black shrink-0">
                              {myOffer.price.toLocaleString("ru-RU")} ₽
                            </span>
                          </div>
                        )}
                      </div>

                      {/* 3. Clear Vertical Route Timeline (Full Readable Addresses) */}
                      <div
                        className="p-3 rounded-2xl border space-y-2 text-xs"
                        style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 mt-1 shrink-0 ring-4 ring-emerald-400/15" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                              Погрузка
                            </div>
                            <div className="font-bold leading-snug break-words" style={{ color: "var(--text-primary)" }}>
                              {s.origin}
                            </div>
                          </div>
                        </div>

                        <div className="pl-1 flex items-center gap-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                          <span className="w-0.5 h-3 bg-zinc-600/70 ml-[3px]" />
                          <span className="px-2 py-0.5 rounded-md bg-black/20 font-semibold" style={{ color: "var(--accent)" }}>
                            🛣️ Расстояние: ~{s.distance} км
                          </span>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-400 mt-1 shrink-0 ring-4 ring-rose-400/15" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                              Выгрузка
                            </div>
                            <div className="font-bold leading-snug break-words" style={{ color: "var(--text-primary)" }}>
                              {s.destination}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 4. Structured Cargo & Payment Grid (2x2 Readable Cells) */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div
                          className="p-2.5 rounded-xl border"
                          style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                        >
                          <div className="text-[10px] text-zinc-400 flex items-center gap-1">
                            <Scale className="w-3 h-3" /> Вес и места
                          </div>
                          <div className="font-bold mt-0.5">
                            {s.weight} кг{s.pallets ? ` · ${s.pallets} пал.` : ""}
                          </div>
                        </div>

                        <div
                          className="p-2.5 rounded-xl border"
                          style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                        >
                          <div className="text-[10px] text-zinc-400 flex items-center gap-1">
                            <Truck className="w-3 h-3" /> Кузов
                          </div>
                          <div className="font-bold mt-0.5 truncate">
                            {s.bodyType}
                          </div>
                        </div>

                        <div
                          className="p-2.5 rounded-xl border"
                          style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                        >
                          <div className="text-[10px] text-zinc-400 flex items-center gap-1">
                            <Package className="w-3 h-3" /> Габариты
                          </div>
                          <div className="font-bold mt-0.5 truncate">
                            {s.length && s.width && s.height
                              ? `${s.length}×${s.width}×${s.height} см`
                              : "Стандартные"}
                          </div>
                        </div>

                        <div
                          className="p-2.5 rounded-xl border"
                          style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                        >
                          <div className="text-[10px] text-zinc-400 flex items-center gap-1">
                            <CreditCard className="w-3 h-3" /> Оплата
                          </div>
                          <div className="font-bold mt-0.5 truncate">
                            {s.paymentMethod}
                          </div>
                        </div>
                      </div>

                      {/* Optional Customer & Notes line */}
                      <div className="text-[11px] flex flex-wrap items-center justify-between gap-1 px-1" style={{ color: "var(--text-secondary)" }}>
                        <span className="truncate">
                          👤 Заказчик: <strong style={{ color: "var(--text-primary)" }}>{s.customerName}</strong>
                        </span>
                        <span className="text-zinc-400 shrink-0">{s.vat}</span>
                      </div>

                      {/* 4.5 Карта маршрута А → Б + перенос в навигатор */}
                      <div onClick={(e) => e.stopPropagation()} className="space-y-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            sound.playClick();
                            setOpenRouteId(openRouteId === s.id ? null : s.id);
                          }}
                          className="w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition hover:opacity-85"
                          style={{
                            backgroundColor: openRouteId === s.id ? "var(--accent-glow)" : "var(--bg-card)",
                            borderColor: openRouteId === s.id ? "var(--accent)" : "var(--border-color)",
                            color: "var(--text-primary)",
                          }}
                        >
                          🗺️ {openRouteId === s.id ? "Скрыть карту маршрута" : "Показать маршрут А → Б на карте"}
                        </button>

                        {openRouteId === s.id && (
                          <div className="space-y-3 p-2.5 rounded-2xl border" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
                            <div className="flex items-center gap-3 text-[11px] font-semibold">
                              <span className="flex items-center gap-1"><span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[9px] font-black flex items-center justify-center">А</span> Погрузка</span>
                              <span className="flex items-center gap-1"><span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">Б</span> Выгрузка</span>
                            </div>
                            <RouteMap
                              shipmentId={s.id}
                              origin={s.origin}
                              destination={s.destination}
                              originPoint={{ lat: s.originLat, lng: s.originLng }}
                              destPoint={{ lat: s.destLat, lng: s.destLng }}
                              height={220}
                            />
                            <NavigatorButtons
                              compact
                              from={{ lat: s.originLat, lng: s.originLng, label: s.origin }}
                              to={{ lat: s.destLat, lng: s.destLng, label: s.destination }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 5. Clear Two-Button Action Bar */}
                    <div
                      className="pt-3 border-t grid grid-cols-2 gap-2"
                      style={{ borderColor: "var(--border-color)" }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                          onOpenShipmentDetails(s);
                        }}
                        className="py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition hover:opacity-85 active:scale-95"
                        style={{
                          backgroundColor: "var(--bg-card)",
                          borderColor: "var(--border-color)",
                          color: "var(--text-primary)",
                        }}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Подробнее
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                          if (alreadyBid) {
                            onOpenShipmentDetails(s);
                          } else {
                            onOpenOfferModal(s);
                          }
                        }}
                        className="py-2.5 px-3 rounded-xl text-xs font-bold text-white shadow transition hover:opacity-90 active:scale-95 flex items-center justify-center gap-1.5"
                        style={{ backgroundColor: alreadyBid ? "#2563eb" : "var(--accent)" }}
                      >
                        {alreadyBid ? "✓ Моя ставка" : "🤝 Взять / Ставка"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: My Trips & Submitted Bids */}
      {activeTab === "my_trips" && (
        <div className="space-y-6">
          {/* Active Trips assigned to this driver */}
          <div>
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
              <Truck className="w-5 h-5 text-emerald-400" />
              Активные рейсы в работе ({assignedShipments.filter((s) => s.status !== "completed").length})
            </h2>

            {assignedShipments.filter((s) => s.status !== "completed").length === 0 ? (
              <div
                className="p-8 rounded-3xl border text-center space-y-2"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
              >
                <p className="text-xs text-zinc-400">
                  У вас пока нет активных рейсов. Откликайтесь на грузы в Каталоге!
                </p>
                <button
                  onClick={() => setActiveTab("catalog")}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  Перейти к поиску грузов
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {assignedShipments
                  .filter((s) => s.status !== "completed")
                  .map((s) => (
                    <div
                      key={s.id}
                      className="p-5 rounded-3xl border shadow-xl space-y-4"
                      style={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--accent)",
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--border-color)" }}>
                        <div>
                          <div className="text-xs font-bold px-2 py-0.5 rounded-full inline-block bg-amber-500/20 text-amber-400 mb-1">
                            Рейс #{s.id} · {s.status === "driver_selected" && "Перевозчик утверждён"}
                            {s.status === "loading" && "Идёт погрузка"}
                            {s.status === "in_transit" && "Груз в пути"}
                            {s.status === "delivered" && "Прибыл на выгрузку"}
                          </div>
                          <h3 className="font-extrabold text-base">{s.cargo}</h3>
                        </div>

                        <div className="text-right">
                          <div className="text-xs text-zinc-400">Оплата по рейсу:</div>
                          <div className="text-xl font-black text-emerald-400">
                            {(s.selectedPrice || s.price).toLocaleString("ru-RU")} ₽
                          </div>
                        </div>
                      </div>

                      {/* Route & Customer Contacts */}
                      <div className="tg-filters-grid grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="space-y-1.5 p-3 rounded-2xl bg-black/20">
                          <div className="text-zinc-400 text-[11px]">Маршрут:</div>
                          <div className="font-bold flex items-start gap-1.5 leading-snug break-words">
                            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{s.origin}</span>
                          </div>
                          <div className="font-bold flex items-start gap-1.5 leading-snug break-words">
                            <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                            <span>{s.destination}</span>
                          </div>
                          <div className="text-[11px] text-zinc-400 pt-1">
                            Подача: {s.pickupDate} {s.pickupTime} · ~{s.distance} км
                          </div>
                        </div>

                        <div className="space-y-1 p-3 rounded-2xl bg-black/20">
                          <div className="text-zinc-400 text-[11px]">Заказчик:</div>
                          <div className="font-bold">{s.customerName}</div>
                          <a
                            href={`tel:${s.customerPhone}`}
                            className="text-emerald-400 font-semibold hover:underline flex items-center gap-1 mt-0.5"
                          >
                            <Phone className="w-3 h-3" /> {s.customerPhone}
                          </a>
                          {s.customerManagerName && (
                            <div className="text-[11px] text-zinc-400">
                              Менеджер: {s.customerManagerName} ({s.customerManagerPhone})
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Маршрут А → Б на карте и перенос в навигатор */}
                      <div className="space-y-3">
                        <div className="text-xs font-bold text-zinc-400">🗺️ Маршрут рейса</div>
                        <RouteMap
                          shipmentId={s.id}
                          origin={s.origin}
                          destination={s.destination}
                          originPoint={{ lat: s.originLat, lng: s.originLng }}
                          destPoint={{ lat: s.destLat, lng: s.destLng }}
                          height={240}
                        />
                        <NavigatorButtons
                          from={{ lat: s.originLat, lng: s.originLng, label: s.origin }}
                          to={{ lat: s.destLat, lng: s.destLng, label: s.destination }}
                        />
                      </div>

                      {/* Interactive Driver Status Stepper Buttons */}
                      <div className="pt-2 border-t" style={{ borderColor: "var(--border-color)" }}>
                        <div className="text-xs font-bold text-zinc-400 mb-2">Обновить статус выполнения:</div>
                        <div className="flex flex-wrap gap-2">
                          {s.status === "driver_selected" && (
                            <button
                              onClick={() => {
                                sound.playClick();
                                onUpdateShipmentStatus(s.id, "loading", 2, "Водитель на адресе, началась погрузка");
                              }}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow"
                            >
                              📦 Я прибыл на погрузку
                            </button>
                          )}

                          {s.status === "loading" && (
                            <button
                              onClick={() => {
                                sound.playClick();
                                onUpdateShipmentStatus(s.id, "in_transit", 3, "Груз загружен, водитель выехал");
                              }}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 shadow"
                            >
                              🚚 Загружен, выезжаю в путь
                            </button>
                          )}

                          {s.status === "in_transit" && (
                            <button
                              onClick={() => {
                                sound.playClick();
                                onUpdateShipmentStatus(s.id, "delivered", 4, "Водитель прибыл на адрес выгрузки");
                              }}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 shadow"
                            >
                              🏁 Прибыл на выгрузку
                            </button>
                          )}

                          {s.status === "delivered" && (
                            <button
                              onClick={() => {
                                sound.playSuccess();
                                onUpdateShipmentStatus(s.id, "completed", 5, "Рейс выполнен, документы подписаны");
                              }}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow"
                            >
                              ✅ Рейс завершён и сдан
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* History of Submitted Bids */}
          <div>
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              История поданных ставок ({myOffers.length})
            </h2>

            <div className="space-y-2.5">
              {myOffers.length === 0 ? (
                <div className="text-xs text-zinc-500 italic p-4 text-center">
                  Вы пока не подавали ставок на бирже
                </div>
              ) : (
                myOffers.map((o) => (
                  <div
                    key={o.id}
                    className="p-3.5 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">Заявка #{o.shipmentId}</span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            o.status === "accepted"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : o.status === "rejected"
                              ? "bg-red-500/20 text-red-400"
                              : "bg-amber-500/20 text-amber-400"
                          }`}
                        >
                          {o.status === "accepted" && "✅ Ставка принята"}
                          {o.status === "rejected" && "❌ Отклонена"}
                          {o.status === "pending" && "🟡 На рассмотрении"}
                        </span>
                      </div>
                      <div className="text-zinc-400 text-xs mt-1">
                        ⏱️ Срок подачи: {o.eta || "Стандартно"}
                      </div>
                      {o.comment && <div className="text-zinc-300 italic text-[11px]">«{o.comment}»</div>}
                    </div>

                    <div className="text-right">
                      <div className="text-base font-black text-emerald-400">
                        {o.price.toLocaleString("ru-RU")} ₽
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Профиль перевозчика — раздельные блоки + компактная панель репутации */}
      {activeTab === "profile" && (
        <DriverProfileSection
          profile={driverProfile}
          reviews={reviews}
          offersCount={myOffers.length}
          onSaveProfile={onSaveProfile}
        />
      )}
    </div>
  );
}
