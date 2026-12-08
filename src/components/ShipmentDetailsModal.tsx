"use client";

import React, { useState } from "react";
import { Shipment, Offer, Review } from "@/db/schema";
import { sound } from "@/utils/sound";
import { RouteMap } from "./route/RouteMap";
import { NavigatorButtons } from "./route/NavigatorButtons";
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Truck,
  Package,
  CreditCard,
  Phone,
  UserCheck,
  CheckCircle2,
  Check,
  Star,
  ShieldCheck,
  Send,
  Navigation,
} from "lucide-react";

interface ShipmentDetailsModalProps {
  shipment: (Shipment & { offers?: Offer[]; reviews?: Review[] }) | null;
  isOpen: boolean;
  onClose: () => void;
  currentRole: "customer" | "driver";
  currentDriverPhone?: string;
  onSelectDriverOffer: (offerId: number) => Promise<void>;
  onUpdateShipmentStatus: (status: string, trackingStep: number, notes?: string) => Promise<void>;
  onOpenReviewModal: (shipmentId: number, partnerName: string, toRole: "customer" | "driver") => void;
  onOpenOfferModal: (shipment: Shipment) => void;
}

const TRACKING_STEPS = [
  { step: 0, key: "open", label: "Поиск перевозчика", desc: "Сбор предложений" },
  { step: 1, key: "driver_selected", label: "Водитель назначен", desc: "Договорённость достигнута" },
  { step: 2, key: "loading", label: "Погрузка", desc: "Водитель на адресе загрузки" },
  { step: 3, key: "in_transit", label: "В пути", desc: "Транспортировка груза" },
  { step: 4, key: "delivered", label: "Прибыл на выгрузку", desc: "Выгрузка и проверка" },
  { step: 5, key: "completed", label: "Рейс завершён", desc: "Оплата и закрытие" },
];

export function ShipmentDetailsModal({
  shipment,
  isOpen,
  onClose,
  currentRole,
  currentDriverPhone,
  onSelectDriverOffer,
  onUpdateShipmentStatus,
  onOpenReviewModal,
  onOpenOfferModal,
}: ShipmentDetailsModalProps) {
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  if (!isOpen || !shipment) return null;

  const currentStep = shipment.trackingStep ?? (shipment.status === "completed" ? 5 : shipment.status === "open" ? 0 : 1);
  const isAssignedDriver = currentRole === "driver" && shipment.selectedDriverPhone === currentDriverPhone;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 shadow-2xl border transition-all"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-color)",
          color: "var(--text-primary)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b mb-5" style={{ borderColor: "var(--border-color)" }}>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--bg-card)", color: "var(--accent)" }}>
                Заявка #{shipment.id}
              </span>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  shipment.status === "completed"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : shipment.status === "open"
                    ? "bg-blue-500/20 text-blue-400"
                    : "bg-amber-500/20 text-amber-400"
                }`}
              >
                {shipment.status === "open" && "🟢 Открыт для ставок"}
                {shipment.status === "driver_selected" && "🤝 Перевозчик выбран"}
                {shipment.status === "loading" && "📦 Идёт погрузка"}
                {shipment.status === "in_transit" && "🚚 Груз в пути"}
                {shipment.status === "delivered" && "🏁 Прибыл на выгрузку"}
                {shipment.status === "completed" && "✅ Завершён"}
                {shipment.status === "cancelled" && "❌ Отменён"}
              </span>
            </div>
            <h2 className="text-xl font-extrabold mt-1">{shipment.cargo}</h2>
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

        {/* Route Card */}
        <div className="p-4 rounded-2xl border mb-5" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-zinc-400">Точка загрузки:</div>
                <div className="font-bold text-sm">{shipment.origin}</div>
                <div className="text-xs text-zinc-400 mt-0.5 flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {shipment.pickupDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {shipment.pickupTime}
                  </span>
                </div>
              </div>
            </div>

            <div className="pl-4 ml-2 border-l-2 border-dashed py-1" style={{ borderColor: "var(--border-color)" }}>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-black/20" style={{ color: "var(--accent)" }}>
                Маршрут: ~{shipment.distance} км
              </span>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-lg bg-red-500/20 text-red-400 mt-0.5">
                <Navigation className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-zinc-400">Точка выгрузки:</div>
                <div className="font-bold text-sm">{shipment.destination}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Карта маршрута: точка А (погрузка) и точка Б (выгрузка) */}
        <div className="mb-5 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              🗺️ Карта маршрута
            </label>
            <div className="flex items-center gap-2.5 text-[11px] font-semibold">
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[9px] font-black flex items-center justify-center">А</span>
                Погрузка
              </span>
              <span className="flex items-center gap-1">
                <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">Б</span>
                Выгрузка
              </span>
            </div>
          </div>
          <RouteMap
            shipmentId={shipment.id}
            origin={shipment.origin}
            destination={shipment.destination}
            originPoint={{ lat: shipment.originLat, lng: shipment.originLng }}
            destPoint={{ lat: shipment.destLat, lng: shipment.destLng }}
            height={260}
          />
          <div className="p-3 rounded-2xl border" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
            <NavigatorButtons
              from={{ lat: shipment.originLat, lng: shipment.originLng, label: shipment.origin }}
              to={{ lat: shipment.destLat, lng: shipment.destLng, label: shipment.destination }}
            />
          </div>
        </div>

        {/* Cargo specs badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5 text-xs">
          <div className="p-3 rounded-xl border" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
            <span className="text-[10px] text-zinc-400 block mb-0.5">Вес груза</span>
            <span className="font-extrabold text-sm">{shipment.weight} кг</span>
          </div>
          <div className="p-3 rounded-xl border" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
            <span className="text-[10px] text-zinc-400 block mb-0.5">Тип кузова</span>
            <span className="font-extrabold text-sm">{shipment.bodyType}</span>
          </div>
          <div className="p-3 rounded-xl border" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
            <span className="text-[10px] text-zinc-400 block mb-0.5">Габариты / Паллеты</span>
            <span className="font-extrabold text-sm">
              {shipment.length && shipment.width && shipment.height
                ? `${shipment.length}×${shipment.width}×${shipment.height} см`
                : "Стандарт"}
              {shipment.pallets ? ` (${shipment.pallets} пал.)` : ""}
            </span>
          </div>
          <div className="p-3 rounded-xl border" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
            <span className="text-[10px] text-zinc-400 block mb-0.5">Оплата</span>
            <span className="font-extrabold text-sm" style={{ color: "var(--accent)" }}>
              {(shipment.selectedPrice || shipment.price).toLocaleString("ru-RU")} ₽
            </span>
            <div className="text-[10px] text-zinc-400">{shipment.paymentMethod} · {shipment.vat}</div>
          </div>
        </div>

        {/* Tracking Stepper */}
        <div className="mb-6">
          <label className="text-xs font-semibold uppercase tracking-wider block mb-3" style={{ color: "var(--text-muted)" }}>
            🛣️ Этапы выполнения перевозки
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            {TRACKING_STEPS.map((s) => {
              const done = currentStep >= s.step;
              const isCurrent = currentStep === s.step;
              return (
                <div
                  key={s.step}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    isCurrent
                      ? "ring-2 scale-102"
                      : done
                      ? "opacity-90"
                      : "opacity-40"
                  }`}
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: isCurrent ? "var(--accent)" : done ? "var(--success)" : "var(--border-color)",
                  }}
                >
                  <div
                    className="w-5 h-5 mx-auto rounded-full flex items-center justify-center text-[10px] font-black mb-1.5"
                    style={{
                      backgroundColor: isCurrent ? "var(--accent)" : done ? "var(--success)" : "var(--bg-surface)",
                      color: "#fff",
                    }}
                  >
                    {done ? "✓" : s.step + 1}
                  </div>
                  <div className="font-bold text-[11px] leading-tight">{s.label}</div>
                </div>
              );
            })}
          </div>
          {shipment.trackingNotes && (
            <div className="mt-2 text-xs p-2.5 rounded-xl bg-black/20 text-zinc-300 italic">
              «{shipment.trackingNotes}»
            </div>
          )}
        </div>

        {/* Assigned Driver / Customer Contacts Card */}
        <div className="p-4 rounded-2xl border mb-5 text-xs" style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}>
          <div className="font-bold text-sm mb-2 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-400" /> Контактные данные участников
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-zinc-400 text-[11px] mb-0.5">Заказчик груза:</div>
              <div className="font-bold">{shipment.customerName}</div>
              <a href={`tel:${shipment.customerPhone}`} className="text-emerald-400 font-semibold hover:underline flex items-center gap-1 mt-0.5">
                <Phone className="w-3 h-3" /> {shipment.customerPhone}
              </a>
              {shipment.customerManagerName && (
                <div className="text-[11px] text-zinc-400 mt-1">
                  Менеджер: {shipment.customerManagerName} ({shipment.customerManagerPhone})
                </div>
              )}
            </div>

            <div>
              <div className="text-zinc-400 text-[11px] mb-0.5">Назначенный перевозчик:</div>
              {shipment.selectedDriverName ? (
                <div>
                  <div className="font-bold">{shipment.selectedDriverName}</div>
                  <div className="text-zinc-300">{shipment.selectedCar} ({shipment.selectedCarPlate})</div>
                  <a href={`tel:${shipment.selectedDriverPhone}`} className="text-emerald-400 font-semibold hover:underline flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" /> {shipment.selectedDriverPhone}
                  </a>
                </div>
              ) : (
                <div className="text-zinc-500 italic">Перевозчик ещё не утверждён заказчиком</div>
              )}
            </div>
          </div>
        </div>

        {/* Driver action controls (Interactive Tracking Controls for the assigned driver) */}
        {currentRole === "driver" && shipment.status !== "completed" && shipment.status !== "cancelled" && (
          <div className="mb-5 p-4 rounded-2xl border bg-black/20" style={{ borderColor: "var(--accent)" }}>
            <div className="font-bold text-sm mb-2">⚡ Действия водителя по рейсу</div>
            <div className="flex flex-wrap gap-2">
              {shipment.status === "open" && (
                <button
                  onClick={() => {
                    sound.playClick();
                    onOpenOfferModal(shipment);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  🤝 Предложить ставку на этот груз
                </button>
              )}

              {isAssignedDriver && shipment.status === "driver_selected" && (
                <button
                  disabled={actionLoading}
                  onClick={async () => {
                    setActionLoading(true);
                    await onUpdateShipmentStatus("loading", 2, "Водитель прибыл на адрес загрузки, идёт приёмка");
                    setActionLoading(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow"
                >
                  📦 Я прибыл на погрузку
                </button>
              )}

              {isAssignedDriver && shipment.status === "loading" && (
                <button
                  disabled={actionLoading}
                  onClick={async () => {
                    setActionLoading(true);
                    await onUpdateShipmentStatus("in_transit", 3, "Груз загружен и закреплён. Машина следует по маршруту");
                    setActionLoading(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 shadow"
                >
                  🚚 Загружен, выезжаю в путь
                </button>
              )}

              {isAssignedDriver && shipment.status === "in_transit" && (
                <button
                  disabled={actionLoading}
                  onClick={async () => {
                    setActionLoading(true);
                    await onUpdateShipmentStatus("delivered", 4, "Водитель прибыл на пункт выгрузки. Идёт передача груза");
                    setActionLoading(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 shadow"
                >
                  🏁 Прибыл на выгрузку
                </button>
              )}

              {isAssignedDriver && shipment.status === "delivered" && (
                <button
                  disabled={actionLoading}
                  onClick={async () => {
                    setActionLoading(true);
                    await onUpdateShipmentStatus("completed", 5, "Груз успешно передан получателю, ТТН подписана");
                    setActionLoading(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow"
                >
                  ✅ Отметить завершение рейса
                </button>
              )}
            </div>
          </div>
        )}

        {/* Customer action controls (Confirm delivered & Rate Driver) */}
        {currentRole === "customer" && (
          <div className="mb-5 flex flex-wrap gap-2">
            {shipment.status === "delivered" && (
              <button
                disabled={actionLoading}
                onClick={async () => {
                  setActionLoading(true);
                  await onUpdateShipmentStatus("completed", 5, "Заказчик подтвердил приёмку груза. Рейс закрыт.");
                  setActionLoading(false);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow flex items-center gap-2"
              >
                <Check className="w-4 h-4 stroke-[3]" /> Подтвердить получение груза и закрыть заказ
              </button>
            )}

            {shipment.status === "completed" && shipment.selectedDriverName && (
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenReviewModal(shipment.id, shipment.selectedDriverName!, "driver");
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow flex items-center gap-2"
                style={{ backgroundColor: "var(--accent)" }}
              >
                <Star className="w-4 h-4 fill-white" /> Оценить перевозчика
              </button>
            )}
          </div>
        )}

        {/* Driver rate customer if completed */}
        {currentRole === "driver" && shipment.status === "completed" && (
          <div className="mb-5">
            <button
              onClick={() => {
                sound.playClick();
                onOpenReviewModal(shipment.id, shipment.customerName, "customer");
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow flex items-center gap-2"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <Star className="w-4 h-4 fill-white" /> Оценить заказчика ({shipment.customerName})
            </button>
          </div>
        )}

        {/* Offers / Bids List for Customer */}
        {currentRole === "customer" && shipment.offers && shipment.offers.length > 0 && (
          <div className="mb-5">
            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: "var(--text-muted)" }}>
              🤝 Предложения от перевозчиков ({shipment.offers.length})
            </label>
            <div className="space-y-2.5">
              {shipment.offers.map((offer) => {
                const isAccepted = offer.status === "accepted";
                const isRejected = offer.status === "rejected";
                return (
                  <div
                    key={offer.id}
                    className={`p-3.5 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isAccepted
                        ? "border-emerald-500 bg-emerald-500/10"
                        : isRejected
                        ? "opacity-50"
                        : "hover:border-zinc-400"
                    }`}
                    style={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: isAccepted ? "#10b981" : "var(--border-color)",
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{offer.driverName}</span>
                        <span className="flex items-center gap-1 text-[11px] font-bold text-yellow-400">
                          <Star className="w-3 h-3 fill-yellow-400" /> {offer.driverRating || 5.0}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-black/20 text-zinc-300">
                          {offer.driverCar} ({offer.driverCarPlate})
                        </span>
                      </div>
                      <div className="text-zinc-400 text-xs mt-1">
                        ⏱️ {offer.eta}
                      </div>
                      {offer.comment && (
                        <div className="text-zinc-300 italic text-[11px] mt-1">
                          «{offer.comment}»
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="text-right">
                        <div className="text-base font-black text-emerald-400">
                          {offer.price.toLocaleString("ru-RU")} ₽
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          {offer.status === "pending" && "Ожидает решения"}
                          {offer.status === "accepted" && "✅ Выбран"}
                          {offer.status === "rejected" && "❌ Отклонён"}
                        </div>
                      </div>

                      {shipment.status === "open" && offer.status === "pending" && (
                        <button
                          disabled={actionLoading}
                          onClick={async () => {
                            sound.playSuccess();
                            setActionLoading(true);
                            await onSelectDriverOffer(offer.id);
                            setActionLoading(false);
                          }}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold text-white shadow transition hover:opacity-90 active:scale-95"
                          style={{ backgroundColor: "var(--accent)" }}
                        >
                          Выбрать
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Reviews on this shipment */}
        {shipment.reviews && shipment.reviews.length > 0 && (
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider block mb-2" style={{ color: "var(--text-muted)" }}>
              ⭐ Отзывы по этому заказу
            </label>
            <div className="space-y-2">
              {shipment.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3 rounded-xl border text-xs"
                  style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold">{rev.fromName} ({rev.fromRole === "customer" ? "Заказчик" : "Водитель"}):</span>
                    <span className="flex items-center gap-1 font-bold text-yellow-400">
                      <Star className="w-3 h-3 fill-yellow-400" /> {rev.rating} / 5
                    </span>
                  </div>
                  <p className="text-zinc-300 italic">«{rev.comment}»</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
