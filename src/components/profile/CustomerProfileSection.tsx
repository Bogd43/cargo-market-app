"use client";

import React, { useState, useEffect } from "react";
import { Review, Shipment } from "@/db/schema";
import { sound } from "@/utils/sound";
import { ProfileReputationBar } from "./ProfileReputationBar";
import {
  Building2,
  Phone,
  UserRound,
  Contact,
  Download,
  Save,
  CheckCircle2,
  Briefcase,
} from "lucide-react";

export interface CustomerProfileData {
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
}

interface CustomerProfileSectionProps {
  profile: CustomerProfileData;
  reviews: Review[];
  shipments: Shipment[];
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
  badge,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  badge?: React.ReactNode;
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
        {badge}
      </header>
      {children}
    </section>
  );
}

export function CustomerProfileSection({
  profile,
  reviews,
  shipments,
  onSaveProfile,
}: CustomerProfileSectionProps) {
  const [name, setName] = useState(profile.name || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [company, setCompany] = useState(profile.companyName || "");
  const [inn, setInn] = useState(profile.inn || "");
  const [managerName, setManagerName] = useState(profile.managerName || "");
  const [managerPhone, setManagerPhone] = useState(profile.managerPhone || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Sync when profile arrives from the server
  useEffect(() => {
    setName(profile.name || "");
    setPhone(profile.phone || "");
    setCompany(profile.companyName || "");
    setInn(profile.inn || "");
    setManagerName(profile.managerName || "");
    setManagerPhone(profile.managerPhone || "");
  }, [profile.id, profile.name, profile.phone, profile.companyName, profile.inn, profile.managerName, profile.managerPhone]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await onSaveProfile({
        id: profile.id,
        role: "customer",
        name,
        phone,
        companyName: company,
        inn,
        managerName,
        managerPhone,
      });
      sound.playSuccess();
      setMessage("✅ Профиль сохранён");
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
      shipments,
      reviews,
      exportedAt: new Date().toISOString(),
      version: "2.5-cargo-market-customer",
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
    <div className="space-y-3">
      {/* CARD 1 — Контактное лицо и реквизиты */}
      <SectionCard
        icon={<UserRound className="w-4 h-4" />}
        title="Контактное лицо и реквизиты"
        subtitle="Данные видны перевозчикам после утверждения ставки"
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls} style={labelStyle}>
                <UserRound className="w-3 h-3 inline mr-1" /> Имя и фамилия *
              </label>
              <input
                required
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
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputCls}
                style={inputStyle}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls} style={labelStyle}>
                <Building2 className="w-3 h-3 inline mr-1" /> Компания / ИП
              </label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div>
              <label className={labelCls} style={labelStyle}>
                <Briefcase className="w-3 h-3 inline mr-1" /> ИНН
              </label>
              <input
                value={inn}
                onChange={(e) => setInn(e.target.value)}
                className={inputCls}
                style={inputStyle}
              />
            </div>
          </div>

          {message && (
            <div
              className="p-2.5 rounded-xl border text-[11px] flex items-center gap-2"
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
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl text-xs font-bold text-white shadow transition active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ backgroundColor: "var(--accent)" }}
          >
            <Save className="w-4 h-4" />
            {saving ? "Сохранение..." : "Сохранить изменения"}
          </button>
        </form>
      </SectionCard>

      {/* CARD 2 — Менеджер для экстренной связи */}
      <SectionCard
        icon={<Contact className="w-4 h-4" />}
        title="Менеджер для экстренной связи"
        subtitle="Контакт дублируется в заявках для связи 24/7"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls} style={labelStyle}>
              Имя менеджера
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
              Телефон менеджера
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
          Изменения вступят в силу после нажатия «Сохранить изменения» в блоке реквизитов.
        </p>
      </SectionCard>

      {/* CARD 3 — Резервная копия */}
      <SectionCard
        icon={<Download className="w-4 h-4" />}
        title="Резервная копия данных"
        subtitle="Профиль, заявки и отзывы в одном JSON-файле"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="flex-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
            Записей к выгрузке: <b>{shipments.length}</b> заявок · <b>{reviews.length}</b> отзывов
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
          ratingTitle="Репутация заказчика"
          ratingSubtitle="Средняя оценка от перевозчиков"
          reviewsTitle="Отзывы перевозчиков"
          reviewsEmptyText="После завершения рейсов водители смогут оценить сотрудничество с вашей компанией."
          verifiedTitle="Проверенный заказчик"
          verifiedPoints={[
            "Телефон подтверждён через SMS-код",
            "Реквизиты компании и ИНН прошли проверку",
            "Привязка к системе Cargo ID выполнена",
            "Доступны заявки с безналичной оплатой",
          ]}
          verifiedNote="Реквизиты и контакты подтверждены"
        />
      </div>
    </div>
  );
}
