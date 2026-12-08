"use client";

import React, { useState, useEffect } from "react";
import { Shipment } from "@/db/schema";
import { sound } from "@/utils/sound";
import { X, Truck, Check, AlertCircle, Calendar, ShieldCheck } from "lucide-react";

interface OfferModalProps {
  shipment: Shipment | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitOffer: (data: {
    shipmentId: number;
    price: number;
    eta: string;
    comment: string;
  }) => Promise<void>;
  driverProfile: {
    name: string;
    phone: string;
    vehicleModel: string | null;
    vehiclePlate: string | null;
    vehicleCapacity: number | null;
  };
}

export function OfferModal({
  shipment,
  isOpen,
  onClose,
  onSubmitOffer,
  driverProfile,
}: OfferModalProps) {
  const [price, setPrice] = useState<number>(shipment?.price || 15000);
  const [eta, setEta] = useState<string>("Готов подать машину ко времени заявки");
  const [comment, setComment] = useState<string>("Чистый кузов, ремни для крепления груза, опытный водитель.");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (shipment) {
      setPrice(shipment.price || 15000);
      setError("");
    }
  }, [shipment?.id, shipment?.price, isOpen]);

  if (!isOpen || !shipment) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!price || price <= 0) {
      setError("Укажите корректную стоимость перевозки.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onSubmitOffer({
        shipmentId: shipment.id,
        price: Number(price),
        eta,
        comment,
      });
      sound.playSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Не удалось отправить ставку";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg rounded-3xl p-6 shadow-2xl border transition-all"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-color)",
          color: "var(--text-primary)",
        }}
      >
        <div className="flex items-center justify-between pb-3 border-b mb-4" style={{ borderColor: "var(--border-color)" }}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl" style={{ backgroundColor: "var(--bg-card)", color: "var(--accent)" }}>
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base">Отклик на перевозку</h3>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Заявка #{shipment.id}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1.5 rounded-xl transition hover:opacity-80"
            style={{ backgroundColor: "var(--bg-card)" }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cargo Summary Pill */}
        <div className="p-3.5 rounded-2xl mb-4 border text-xs" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
          <div className="font-bold text-sm mb-1">{shipment.cargo}</div>
          <div className="flex items-center gap-2 mb-1.5" style={{ color: "var(--text-secondary)" }}>
            <span>📍 {shipment.origin}</span>
            <span>→</span>
            <span>📍 {shipment.destination}</span>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className="px-2 py-0.5 rounded-md bg-black/20">⚖️ {shipment.weight} кг</span>
            <span className="px-2 py-0.5 rounded-md bg-black/20">🛣️ {shipment.distance} км</span>
            <span className="px-2 py-0.5 rounded-md bg-black/20">📅 {shipment.pickupDate} {shipment.pickupTime}</span>
            <span className="px-2 py-0.5 rounded-md font-bold text-emerald-400 bg-emerald-500/10">
              Бюджет заказчика: {shipment.price.toLocaleString("ru-RU")} ₽
            </span>
          </div>
        </div>

        {/* Driver Vehicle Snapshot */}
        <div className="p-3 rounded-xl mb-4 flex items-center justify-between text-xs" style={{ backgroundColor: "var(--bg-card-hover)" }}>
          <div>
            <div className="text-[11px]" style={{ color: "var(--text-muted)" }}>Подача от лица:</div>
            <div className="font-bold">{driverProfile.name || "Водитель"} · {driverProfile.vehicleModel || "Mercedes Vito"} ({driverProfile.vehiclePlate || "А777СК"})</div>
          </div>
          <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" /> Проверен
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Ваша ставка (предлагаемая цена, ₽)
            </label>
            <div className="relative">
              <input
                type="number"
                min="500"
                step="500"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                required
                className="w-full px-4 py-2.5 rounded-xl border text-lg font-black outline-none transition"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-color)",
                  color: "var(--text-primary)",
                }}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold" style={{ color: "var(--accent)" }}>
                ₽
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Готовность к подаче / Время прибытия
            </label>
            <input
              type="text"
              value={eta}
              onChange={(e) => setEta(e.target.value)}
              placeholder="Например: Готов прибыть через 40 мин"
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none transition"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Комментарий для заказчика
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none transition resize-none"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl border text-xs font-bold transition hover:opacity-80"
              style={{ borderColor: "var(--border-color)" }}
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white shadow-lg flex items-center justify-center gap-2 transition hover:opacity-90 active:scale-95 disabled:opacity-50"
              style={{ backgroundColor: "var(--accent)" }}
            >
              {loading ? (
                "Отправка..."
              ) : (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  Отправить ставку
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
