"use client";

import React, { useState } from "react";
import { Shipment, Offer, Review } from "@/db/schema";
import { Calculator } from "./Calculator";
import { CustomerProfileSection } from "./profile/CustomerProfileSection";
import { sound } from "@/utils/sound";
import {
  Package,
  PlusCircle,
  Calculator as CalcIcon,
  User,
  Star,
  MapPin,
  Calendar,
  Clock,
  Truck,
  Phone,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Download,
  Upload,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface CustomerDashboardProps {
  shipments: (Shipment & { offersCount?: number })[];
  customerProfile: {
    id?: number;
    name: string;
    phone: string;
    email?: string;
    companyName?: string;
    inn?: string;
    managerName?: string;
    managerPhone?: string;
    rating: number;
    reviewsCount: number;
  };
  onSaveProfile: (data: Record<string, unknown>) => Promise<void>;
  onCreateShipment: (data: Record<string, unknown>) => Promise<void>;
  onOpenShipmentDetails: (shipment: Shipment) => void;
  reviews: Review[];
  activeTab: "orders" | "create" | "calc" | "profile";
  setActiveTab: (tab: "orders" | "create" | "calc" | "profile") => void;
}

export function CustomerDashboard({
  shipments,
  customerProfile,
  onSaveProfile,
  onCreateShipment,
  onOpenShipmentDetails,
  reviews,
  activeTab,
  setActiveTab,
}: CustomerDashboardProps) {
  // New Shipment Form State
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [cargo, setCargo] = useState("");
  const [weight, setWeight] = useState<number | "">("");
  const [distance, setDistance] = useState<number | "">(120);
  const [length, setLength] = useState<number | "">("");
  const [width, setWidth] = useState<number | "">("");
  const [height, setHeight] = useState<number | "">("");
  const [pallets, setPallets] = useState<number>(0);
  const [bodyType, setBodyType] = useState("Фургон");
  const [loadType, setLoadType] = useState("Отдельная машина");
  const [price, setPrice] = useState<number | "">("");
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [pickupDate, setPickupDate] = useState(tomorrow);
  const [pickupTime, setPickupTime] = useState("10:00");
  const [paymentMethod, setPaymentMethod] = useState("Безналичный расчёт");
  const [vat, setVat] = useState("Без НДС");
  const [paymentDetails, setPaymentDetails] = useState("Предоплата 50%, остаток по прибытии");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  // Customer Profile Edit State
  const [profName, setProfName] = useState(customerProfile.name);
  const [profPhone, setProfPhone] = useState(customerProfile.phone);
  const [profCompany, setProfCompany] = useState(customerProfile.companyName || "");
  const [profInn, setProfInn] = useState(customerProfile.inn || "");
  const [profManager, setProfManager] = useState(customerProfile.managerName || "");
  const [profManagerPhone, setProfManagerPhone] = useState(customerProfile.managerPhone || "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  // Orders Filter
  const [orderFilter, setOrderFilter] = useState<"all" | "open" | "active" | "completed">("all");

  const filteredOrders = shipments.filter((s) => {
    if (orderFilter === "open") return s.status === "open";
    if (orderFilter === "active")
      return ["driver_selected", "loading", "in_transit", "delivered"].includes(s.status);
    if (orderFilter === "completed") return s.status === "completed";
    return true;
  });

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination || !cargo || !weight || !price) {
      setFormError("Заполните маршрут, груз, вес и предлагаемую стоимость.");
      return;
    }
    setFormError("");
    setFormLoading(true);
    try {
      await onCreateShipment({
        customerName: profName || customerProfile.name,
        customerPhone: profPhone || customerProfile.phone,
        customerManagerName: profManager || customerProfile.managerName,
        customerManagerPhone: profManagerPhone || customerProfile.managerPhone,
        origin,
        destination,
        cargo,
        weight: Number(weight),
        distance: Number(distance) || 50,
        length: length ? Number(length) : null,
        width: width ? Number(width) : null,
        height: height ? Number(height) : null,
        pallets: Number(pallets) || 0,
        bodyType,
        loadType,
        price: Number(price),
        pickupDate,
        pickupTime,
        paymentMethod,
        vat,
        paymentDetails,
      });
      sound.playSuccess();
      setActiveTab("orders");
      // Reset form
      setOrigin("");
      setDestination("");
      setCargo("");
      setWeight("");
      setPrice("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Не удалось создать заявку";
      setFormError(msg);
    } finally {
      setFormLoading(false);
    }
  };

  const handleApplyFromCalc = (data: {
    origin: string;
    destination: string;
    cargo: string;
    weight: number;
    distance: number;
    length: number;
    width: number;
    height: number;
    pallets: number;
    price: number;
    pickupDate: string;
    pickupTime: string;
  }) => {
    setOrigin(data.origin);
    setDestination(data.destination);
    setCargo(data.cargo);
    setWeight(data.weight);
    setDistance(data.distance);
    setLength(data.length);
    setWidth(data.width);
    setHeight(data.height);
    setPallets(data.pallets);
    setPrice(data.price);
    setPickupDate(data.pickupDate);
    setPickupTime(data.pickupTime);
    setActiveTab("create");
  };

  const handleSaveProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage("");
    try {
      await onSaveProfile({
        id: customerProfile.id,
        role: "customer",
        name: profName,
        phone: profPhone,
        companyName: profCompany,
        inn: profInn,
        managerName: profManager,
        managerPhone: profManagerPhone,
      });
      sound.playSuccess();
      setProfileMessage("✅ Данные профиля успешно обновлены!");
      setTimeout(() => setProfileMessage(""), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Ошибка сохранения";
      setProfileMessage("⚠️ " + msg);
    } finally {
      setProfileSaving(false);
    }
  };

  // Export JSON backup
  const handleExportBackup = () => {
    const data = {
      profile: customerProfile,
      shipments,
      reviews,
      timestamp: new Date().toISOString(),
      version: "2.5-cargo-market",
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cargo-market-customer-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    sound.playSuccess();
  };

  return (
    <div className="space-y-6">
      {/* Customer Hero Banner */}
      <div
        className="tg-hero-pad p-5 sm:p-6 rounded-3xl border shadow-xl relative overflow-hidden transition-all"
        style={{
          background: "linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-card) 100%)",
          borderColor: "var(--border-color)",
        }}
      >
        <div className="max-w-2xl relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold px-3 py-1 rounded-full text-amber-400 bg-amber-500/10 border border-amber-500/20">
              📦 Кабинет Заказчика
            </span>
            <span className="text-xs text-zinc-400">
              {customerProfile.companyName || "ООО «Логистик Сити»"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mb-2">
            Размещайте грузы и получайте ставки от перевозчиков
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 mb-5 leading-relaxed">
            Автоматический подбор подходящего транспорта, прямой контакт с водителем, прозрачный калькулятор и онлайн-отслеживание рейса.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab("create");
              }}
              className="px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-lg flex items-center gap-2 transition hover:opacity-90 active:scale-95"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <PlusCircle className="w-4 h-4" /> Разместить перевозку
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setActiveTab("calc");
              }}
              className="px-4 py-2.5 rounded-xl font-bold text-xs border transition hover:opacity-85"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            >
              <CalcIcon className="w-4 h-4 inline mr-1 text-amber-400" />
              Калькулятор стоимости
            </button>
          </div>
        </div>

        {/* Decorative background truck illustration */}
        <div className="absolute -right-6 -bottom-6 opacity-10 text-9xl pointer-events-none select-none">
          📦
        </div>
      </div>

      {/* Navigation Pills */}
      <div className="desktop-only flex gap-2 p-1.5 rounded-2xl border overflow-x-auto" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
        {[
          { id: "orders", label: "Мои заявки", icon: <Package className="w-4 h-4" />, count: shipments.length },
          { id: "create", label: "Новая перевозка", icon: <PlusCircle className="w-4 h-4" /> },
          { id: "calc", label: "Калькулятор", icon: <CalcIcon className="w-4 h-4" /> },
          { id: "profile", label: "Профиль компании", icon: <User className="w-4 h-4" /> },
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

      {/* TAB 1: Orders */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Package className="w-5 h-5" style={{ color: "var(--accent)" }} />
              Заявки на перевозку ({filteredOrders.length})
            </h2>

            {/* Filter tags */}
            <div className="flex gap-1.5 overflow-x-auto text-xs">
              {[
                { id: "all", label: "Все" },
                { id: "open", label: "Открытые (сбор ставок)" },
                { id: "active", label: "В работе" },
                { id: "completed", label: "Завершённые" },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    sound.playClick();
                    setOrderFilter(f.id as typeof orderFilter);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition ${
                    orderFilter === f.id ? "text-white" : "hover:opacity-80"
                  }`}
                  style={{
                    backgroundColor: orderFilter === f.id ? "var(--accent)" : "var(--bg-card)",
                    borderColor: orderFilter === f.id ? "var(--accent)" : "var(--border-color)",
                    color: orderFilter === f.id ? "#ffffff" : "var(--text-secondary)",
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div
              className="p-10 rounded-3xl border text-center space-y-3"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
            >
              <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-black/20 text-2xl">
                📦
              </div>
              <h3 className="font-bold text-base">В этом разделе нет заявок</h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Создайте первую заявку с адресами, параметрами груза и желаемой датой подачи.
              </p>
              <button
                onClick={() => setActiveTab("create")}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow"
                style={{ backgroundColor: "var(--accent)" }}
              >
                + Создать заявку
              </button>
            </div>
          ) : (
            <div className="orders-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredOrders.map((s) => (
                <article
                  key={s.id}
                  onClick={() => {
                    sound.playClick();
                    onOpenShipmentDetails(s);
                  }}
                  className="p-4 sm:p-5 rounded-3xl border transition-all hover:border-[var(--accent)] cursor-pointer relative shadow-lg flex flex-col justify-between gap-3 overflow-hidden"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: s.status === "open" ? "var(--accent)" : "var(--border-color)",
                  }}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg"
                        style={{ backgroundColor: "var(--bg-card)", color: "var(--accent)" }}
                      >
                        Заявка #{s.id}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          s.status === "completed"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : s.status === "open"
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-amber-500/20 text-amber-400"
                        }`}
                      >
                        {s.status === "open" && `🟡 Сбор ставок (${s.offersCount || 0})`}
                        {s.status === "driver_selected" && "🤝 Водитель назначен"}
                        {s.status === "loading" && "📦 Погрузка"}
                        {s.status === "in_transit" && "🚚 В пути"}
                        {s.status === "delivered" && "🏁 Прибыл на выгрузку"}
                        {s.status === "completed" && "✅ Завершён"}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-[15px] sm:text-base leading-snug break-words">
                      {s.cargo}
                    </h3>

                    {/* Readable Route Block */}
                    <div
                      className="p-3 rounded-2xl border space-y-1.5 text-xs"
                      style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                    >
                      <div className="flex items-start gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                        <span className="font-semibold leading-snug break-words" style={{ color: "var(--text-primary)" }}>
                          {s.origin}
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="w-2 h-2 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                        <span className="font-semibold leading-snug break-words" style={{ color: "var(--text-primary)" }}>
                          {s.destination}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="px-2.5 py-1.5 rounded-xl bg-black/20 font-semibold">
                        ⚖️ {s.weight} кг · {s.distance} км
                      </div>
                      <div className="px-2.5 py-1.5 rounded-xl bg-black/20 font-semibold truncate">
                        🚛 {s.bodyType}
                      </div>
                      <div className="col-span-2 px-2.5 py-1.5 rounded-xl bg-black/20 font-semibold">
                        📅 Подача: {s.pickupDate} в {s.pickupTime}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-2" style={{ borderColor: "var(--border-color)" }}>
                    <div>
                      <div className="text-[10px] text-zinc-400">Стоимость:</div>
                      <div className="text-lg font-black text-emerald-400">
                        {(s.selectedPrice || s.price).toLocaleString("ru-RU")} ₽
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {s.offersCount && s.offersCount > 0 ? (
                        <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-400">
                          {s.offersCount} откликов
                        </span>
                      ) : null}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playClick();
                          onOpenShipmentDetails(s);
                        }}
                        className="px-3 py-2 rounded-xl text-xs font-bold text-white shadow hover:opacity-90 flex items-center gap-1"
                        style={{ backgroundColor: "var(--accent)" }}
                      >
                        Подробнее <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Create Shipment Form */}
      {activeTab === "create" && (
        <div
          className="p-6 rounded-3xl border shadow-xl transition-all"
          style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
        >
          <div className="flex items-center gap-3 pb-4 mb-5 border-b" style={{ borderColor: "var(--border-color)" }}>
            <div className="p-3 rounded-2xl text-white" style={{ backgroundColor: "var(--accent)" }}>
              <PlusCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black">Создать заявку на перевозку</h2>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Заявка появится на бирже и станет доступна проверенным водителям
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateShipment} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Откуда (город, точный адрес загрузки) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Москва, 1-й Магистральный тупик 5"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Куда (город, точный адрес выгрузки) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Санкт-Петербург, Софийская 14"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                Наименование и характер груза *
              </label>
              <input
                type="text"
                required
                placeholder="Например: Запчасти для автосервиса в картонных коробках"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none"
                style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Вес груза, кг *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="450"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Расстояние, км
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="700"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Тип кузова
                </label>
                <select
                  value={bodyType}
                  onChange={(e) => setBodyType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                >
                  <option>Фургон</option>
                  <option>Тент</option>
                  <option>Изотерм</option>
                  <option>Рефрижератор</option>
                  <option>Бортовой</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Тип загрузки
                </label>
                <select
                  value={loadType}
                  onChange={(e) => setLoadType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                >
                  <option>Отдельная машина</option>
                  <option>Попутный груз</option>
                  <option>Догруз</option>
                </select>
              </div>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Длина, см
                </label>
                <input
                  type="number"
                  placeholder="120"
                  value={length}
                  onChange={(e) => setLength(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Ширина, см
                </label>
                <input
                  type="number"
                  placeholder="80"
                  value={width}
                  onChange={(e) => setWidth(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Высота, см
                </label>
                <input
                  type="number"
                  placeholder="100"
                  value={height}
                  onChange={(e) => setHeight(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Паллеты (шт)
                </label>
                <input
                  type="number"
                  min="0"
                  value={pallets}
                  onChange={(e) => setPallets(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>
            </div>

            {/* Date and Price */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  📅 Дата подачи машины *
                </label>
                <input
                  type="date"
                  required
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  🕒 Время подачи машины *
                </label>
                <input
                  type="time"
                  required
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Предлагаемая цена (бюджет, ₽) *
                </label>
                <input
                  type="number"
                  min="500"
                  step="500"
                  required
                  placeholder="Например: 12000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border text-sm font-black outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)", color: "var(--accent)" }}
                />
              </div>
            </div>

            {/* Payment & VAT */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  Способ оплаты
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                >
                  <option>Безналичный расчёт</option>
                  <option>Перевод на карту</option>
                  <option>Наличные</option>
                  <option>Банковский счёт</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                  НДС
                </label>
                <select
                  value={vat}
                  onChange={(e) => setVat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                >
                  <option>Без НДС</option>
                  <option>НДС включён в стоимость</option>
                  <option>НДС начисляется отдельно</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
                Условия оплаты и примечания к рейсу
              </label>
              <input
                type="text"
                placeholder="Например: Оплата 50% при загрузке, 50% на выгрузке после проверки"
                value={paymentDetails}
                onChange={(e) => setPaymentDetails(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none"
                style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
              />
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={formLoading}
              className="w-full py-3 rounded-2xl font-bold text-sm text-white shadow-xl flex items-center justify-center gap-2 transition hover:opacity-90 active:scale-98 disabled:opacity-50"
              style={{ backgroundColor: "var(--accent)" }}
            >
              {formLoading ? "Публикация заявки..." : "📦 Опубликовать заявку на бирже"}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: Calculator */}
      {activeTab === "calc" && (
        <Calculator onApplyToNewShipment={handleApplyFromCalc} />
      )}

      {/* TAB 4: Профиль заказчика — раздельные блоки + компактная панель репутации */}
      {activeTab === "profile" && (
        <CustomerProfileSection
          profile={customerProfile}
          reviews={reviews}
          shipments={shipments}
          onSaveProfile={onSaveProfile}
        />
      )}
    </div>
  );
}
