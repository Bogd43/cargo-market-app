"use client";

import React, { useState, useEffect } from "react";
import { Review } from "@/db/schema";
import { sound } from "@/utils/sound";
import { ProfileReputationBar } from "./ProfileReputationBar";
import {
  UserRound,
  Phone,
  Car,
  Hash,
  Contact,
  Download,
  Save,
  CheckCircle2,
} from "lucide-react";

export interface DriverProfileData {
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
}

interface DriverProfileSectionProps {
  profile: DriverProfileData;
  reviews: Review[];
  offersCount?: number;
  onSaveProfile: (data: Record<string, unknown>) => Promise<void>;
}

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none transition focus:border-[var(--accent)]";
const inputStyle = { backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" } as const;
const labelCls = "block text-[11px] font-semibold mb-1";
const labelStyle = { color: "var(--text-secondary)" } as const;

function SectionCard({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="p-4 rounded-3xl border shadow-lg"
      style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
    >
      <header className="flex items-center gap-2.5 pb-3 mb-3 border-b" style={{ borderColor: "var(--border-color)" }}>
        <span
          className="p-2 rounded-xl shrink-0"
          style={{ backgroundColor: "var(--bg-card)", color: "var(--accent)" }}
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-black text-sm leading-tight">{title}</h3>
          {subtitle && (
            <p className="text-[10px] leading-tight" style={{ color: "var(--text-secondary)" }}>
              {subtitle}
            </p>
          )}
        </div>
      </header>
      {children}
    </section>
  );
}

export function DriverProfileSection({
  profile,
  reviews,
  offersCount = 0,
  onSaveProfile,
}: DriverProfileSectionProps) {
  const [name, setName] = useState(profile.name || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [managerName, setManagerName] = useState(profile.managerName || "");
  const [managerPhone, setManagerPhone] = useState(profile.managerPhone || "");
  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel || "");
  const [vehiclePlate, setVehiclePlate] = useState(profile.vehiclePlate || "");
  const [vehicleColor, setVehicleColor] = useState(profile.vehicleColor || "");
  const [vehicleType, setVehicleType] = useState(profile.vehicleType || "Фургон");
  const [vehicleCapacity, setVehicleCapacity] = useState<number>(profile.vehicleCapacity || 1200);
  const [vehicleVolume, setVehicleVolume] = useState<number>(profile.vehicleVolume || 6.2);
  const [vehicleDimensions, setVehicleDimensions] = useState(profile.vehicleDimensions || "");
  const [statusNote, setStatusNote] = useState(profile.statusNote || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setName(profile.name || "");
    setPhone(profile.phone || "");
    setManagerName(profile.managerName || "");
    setManagerPhone(profile.managerPhone || "");
    setVehicleModel(profile.vehicleModel || "");
    setVehiclePlate(profile.vehiclePlate || "");
    setVehicleColor(profile.vehicleColor || "");
    setVehicleType(profile.vehicleType || "Фургон");
    setVehicleCapacity(profile.vehicleCapacity || 1200);
    setVehicleVolume(profile.vehicleVolume || 6.2);
    setVehicleDimensions(profile.vehicleDimensions || "");
    setStatusNote(profile.statusNote || "");
  }, [
    profile.id,
    profile.name,
    profile.phone,
    profile.managerName,
    profile.managerPhone,
    profile.vehicleModel,
    profile.vehiclePlate,
    profile.vehicleColor,
    profile.vehicleType,
    profile.vehicleCapacity,
    profile.vehicleVolume,
    profile.vehicleDimensions,
    profile.statusNote,
  ]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await onSaveProfile({
        id: profile.id,
        role: "driver",
        name,
        phone,
        managerName,
        managerPhone,
        vehicleModel,
        vehiclePlate,
        vehicleColor,
        vehicleType,
        vehicleCapacity: Number(vehicleCapacity),
        vehicleVolume: Number(vehicleVolume),
        vehicleDimensions,
        statusNote,
      });
      sound.playSuccess();
      setMessage("✅ Профиль и автомобиль сохранены");
    } catch (err: unknown) {
      setMessage("⚠️ " + (err instanceof Error ? err.message : "Ошибка сохранения"));
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(""), 3500);
    }
  };

  const handleExport = () => {
    const data = {
      profile,
      reviews,
      offersCount,
      exportedAt: new Date().toISOString(),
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
    <div className="space-y-3">
      {/* CARD 1 — Личные данные водителя */}
      <SectionCard
        icon={<UserRound className="w-4 h-4" />}
        title="Личные данные водителя"
        subtitle="ФИО и телефон передаются заказчику после утверждения ставки"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls} style={labelStyle}>
              <UserRound className="w-3 h-3 inline mr-1" /> ФИО *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
              style={inputStyle}
            />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>
              <Phone className="w-3 h-3 inline mr-1" /> Телефон *
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputCls}
              style={inputStyle}
            />
          </div>
        </div>
        <div className="mt-3">
          <label className={labelCls} style={labelStyle}>
            Статус на линии
          </label>
          <input
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="Например: На линии в Москве, готов к срочной погрузке"
            className={inputCls}
            style={inputStyle}
          />
        </div>
      </SectionCard>

      {/* CARD 2 — Данные автомобиля */}
      <SectionCard
        icon={<Car className="w-4 h-4" />}
        title="Данные автомобиля"
        subtitle="Используются для фильтрации грузов и подбора ставок"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls} style={labelStyle}>
              <Car className="w-3 h-3 inline mr-1" /> Марка и модель
            </label>
            <input
              value={vehicleModel}
              onChange={(e) => setVehicleModel(e.target.value)}
              className={inputCls}
              style={inputStyle}
            />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>
              <Hash className="w-3 h-3 inline mr-1" /> Госномер
            </label>
            <input
              value={vehiclePlate}
              onChange={(e) => setVehiclePlate(e.target.value.toUpperCase())}
              className={`${inputCls} font-mono font-bold uppercase`}
              style={inputStyle}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
          <div>
            <label className={labelCls} style={labelStyle}>
              Цвет
            </label>
            <input
              value={vehicleColor}
              onChange={(e) => setVehicleColor(e.target.value)}
              className={inputCls}
              style={inputStyle}
            />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>
              Кузова
            </label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className={inputCls}
              style={inputStyle}
            >
              <option>Фургон</option>
              <option>Тент</option>
              <option>Изотерм</option>
              <option>Рефрижератор</option>
              <option>Бортовой</option>
            </select>
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>
              Грузоподъёмность, кг
            </label>
            <input
              type="number"
              value={vehicleCapacity}
              onChange={(e) => setVehicleCapacity(Number(e.target.value))}
              className={inputCls}
              style={inputStyle}
            />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>
              Объём, м³
            </label>
            <input
              type="number"
              step="0.1"
              value={vehicleVolume}
              onChange={(e) => setVehicleVolume(Number(e.target.value))}
              className={inputCls}
              style={inputStyle}
            />
          </div>
        </div>

        <div className="mt-3">
          <label className={labelCls} style={labelStyle}>
            Габариты грузового отсека (Д × Ш × В, см)
          </label>
          <input
            value={vehicleDimensions}
            onChange={(e) => setVehicleDimensions(e.target.value)}
            placeholder="280 × 165 × 135"
            className={inputCls}
            style={inputStyle}
          />
        </div>

        {message && (
          <div
            className="mt-3 p-2.5 rounded-xl border text-[11px] flex items-center gap-2"
            style={{
              backgroundColor: message.startsWith("✅") ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
              borderColor: message.startsWith("✅") ? "rgba(16,185,129,0.35)" : "rgba(239,68,68,0.35)",
              color: message.startsWith("✅") ? "#34d399" : "#f87171",
            }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {message}
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="mt-3 w-full py-2.5 rounded-xl text-xs font-bold text-white shadow transition active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
          style={{ backgroundColor: "var(--accent)" }}
        >
          <Save className="w-4 h-4" />
          {saving ? "Сохранение..." : "Сохранить профиль и автомобиль"}
        </button>
      </SectionCard>

      {/* CARD 3 — Диспетчер для экстренной связи */}
      <SectionCard
        icon={<Contact className="w-4 h-4" />}
        title="Диспетчер для экстренной связи"
        subtitle="Дублирующий контакт на случай непредвиденных ситуаций в рейсе"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls} style={labelStyle}>
              Имя диспетчера
            </label>
            <input
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              className={inputCls}
              style={inputStyle}
            />
          </div>
          <div>
            <label className={labelCls} style={labelStyle}>
              Телефон диспетчера
            </label>
            <input
              value={managerPhone}
              onChange={(e) => setManagerPhone(e.target.value)}
              className={inputCls}
              style={inputStyle}
            />
          </div>
        </div>
        <p className="text-[10px] mt-2" style={{ color: "var(--text-muted)" }}>
          Изменения вступят в силу после сохранения в блоке «Данные автомобиля».
        </p>
      </SectionCard>

      {/* CARD 4 — Резервная копия */}
      <SectionCard
        icon={<Download className="w-4 h-4" />}
        title="Резервная копия данных"
        subtitle="Профиль, автомобиль, ставки и отзывы в одном файле"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="flex-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
            Записей к выгрузке: <b>{offersCount}</b> ставок · <b>{reviews.length}</b> отзывов
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition hover:opacity-85"
            style={{ borderColor: "var(--border-color)", backgroundColor: "var(--bg-card)" }}
          >
            <Download className="w-3.5 h-3.5" /> Скачать .json
          </button>
        </div>
      </SectionCard>

      {/* BOTTOM — компактная горизонтальная панель репутации */}
      <div className="pt-1">
        <ProfileReputationBar
          rating={profile.rating}
          reviews={reviews}
          ratingTitle="Репутация перевозчика"
          ratingSubtitle="Средняя оценка от заказчиков"
          reviewsTitle="Отзывы заказчиков"
          reviewsEmptyText="Выполняйте рейсы без задержек — заказчики смогут оставить вам рекомендацию."
          verifiedTitle="Проверенный перевозчик"
          verifiedPoints={[
            "Паспорт и водительское удостоверение проверены",
            "СТС автомобиля подтверждён",
            "Телефон подтверждён через SMS-код",
            "Допуск к заявкам с безналичной оплатой и НДС",
          ]}
          verifiedNote="Документы водителя и авто подтверждены"
        />
      </div>
    </div>
  );
}
