"use client";

import React, { useState } from "react";
import { sound } from "@/utils/sound";
import {
  Calculator as CalcIcon,
  Package,
  Truck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

interface CalculatorProps {
  onApplyToNewShipment: (data: {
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
  }) => void;
}

export function Calculator({ onApplyToNewShipment }: CalculatorProps) {
  const [origin, setOrigin] = useState("Москва, МКАД 14 км");
  const [destination, setDestination] = useState("Санкт-Петербург, КАД Юг");
  const [cargo, setCargo] = useState("Коробки с товаром (электроника)");
  const [weight, setWeight] = useState<number>(450);
  const [length, setLength] = useState<number>(140);
  const [width, setWidth] = useState<number>(100);
  const [height, setHeight] = useState<number>(110);
  const [pallets, setPallets] = useState<number>(1);
  const [distance, setDistance] = useState<number>(700);

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [pickupDate, setPickupDate] = useState(tomorrow);
  const [pickupTime, setPickupTime] = useState("10:00");

  const [loaders, setLoaders] = useState<number>(1);
  const [loaderHours, setLoaderHours] = useState<number>(2);
  const [loadingService, setLoadingService] = useState<boolean>(true);
  const [unloadingService, setUnloadingService] = useState<boolean>(true);

  const [result, setResult] = useState<{
    volume: number;
    routeCost: number;
    loaderCost: number;
    servicesCost: number;
    total: number;
    recommendedVehicle: string;
    warnings: string[];
  } | null>(null);

  const handleCalculate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    sound.playClick();

    if (!weight || !length || !width || !height || !distance) {
      alert("Пожалуйста, заполните вес, габариты и расстояние.");
      return;
    }

    const volume = Number(((length * width * height) / 1000000).toFixed(2));
    // Russian intercity & regional logistics formula
    // Base per-km rate: 45-65 rub/km + base departure cost
    const kmRate = distance > 300 ? 48 : 65;
    let routeCost = Math.round(Math.max(2500, distance * kmRate + (weight > 1000 ? weight * 4 : 0)));

    const loaderHourlyRate = 600;
    const loaderCost = loaders * loaderHours * loaderHourlyRate;
    const servicesCost = (loadingService ? 500 : 0) + (unloadingService ? 500 : 0);

    const total = routeCost + loaderCost + servicesCost;

    // Vehicle recommendation and checks
    const warnings: string[] = [];
    let recommendedVehicle = "Mercedes Vito / Газель Next (до 1.5 т)";

    if (weight > 1200 && weight <= 2500) {
      recommendedVehicle = "Газель Удлинённая / Ford Transit (до 2.5 т)";
    } else if (weight > 2500 && weight <= 5000) {
      recommendedVehicle = "Валдай / Isuzu 5-тонник";
    } else if (weight > 5000) {
      recommendedVehicle = "Еврофура 20 тонн / Сцепка";
    }

    if (volume > 9) {
      warnings.push(`Объём груза (${volume} м³) превышает стандартный фургон Vito (6-7 м³). Потребуется Газель 4 метра.`);
    }
    if (weight > 1500) {
      warnings.push(`Вес (${weight} кг) превышает грузоподъёмность легковых фургонов.`);
    }

    setResult({
      volume,
      routeCost,
      loaderCost,
      servicesCost,
      total,
      recommendedVehicle,
      warnings,
    });
  };

  const handleApply = () => {
    if (!result) return;
    sound.playSuccess();
    onApplyToNewShipment({
      origin,
      destination,
      cargo: `${cargo} (${loaders > 0 ? `Грузчики: ${loaders} чел.` : "Без грузчиков"})`,
      weight: Number(weight),
      distance: Number(distance),
      length: Number(length),
      width: Number(width),
      height: Number(height),
      pallets: Number(pallets),
      price: result.total,
      pickupDate,
      pickupTime,
    });
  };

  return (
    <div
      className="p-6 rounded-3xl border shadow-xl transition-all"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-color)",
      }}
    >
      <div className="flex items-center gap-3 pb-4 mb-5 border-b" style={{ borderColor: "var(--border-color)" }}>
        <div className="p-3 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: "var(--accent)" }}>
          <CalcIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-black">Логистический калькулятор</h2>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Расчёт стоимости доставки, объёма (м³) и подбор грузового автомобиля
          </p>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleCalculate(); }} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Откуда (адрес загрузки)
            </label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Куда (адрес доставки)
            </label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Описание груза
            </label>
            <input
              type="text"
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Вес груза, кг
            </label>
            <input
              type="number"
              min="1"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              required
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none"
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
              value={distance}
              onChange={(e) => setDistance(Number(e.target.value))}
              required
              className="w-full px-3.5 py-2 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            />
          </div>
        </div>

        {/* Dimensions row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Длина, см
            </label>
            <input
              type="number"
              min="1"
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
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
              min="1"
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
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
              min="1"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Количество палет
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

        {/* Date and Loaders */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              📅 Дата подачи
            </label>
            <input
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              🕒 Время подачи
            </label>
            <input
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Грузчики (чел)
            </label>
            <select
              value={loaders}
              onChange={(e) => setLoaders(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            >
              <option value="0">Без грузчиков</option>
              <option value="1">1 грузчик</option>
              <option value="2">2 грузчика</option>
              <option value="3">3 грузчика</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Часы работы
            </label>
            <input
              type="number"
              min="1"
              max="12"
              value={loaderHours}
              onChange={(e) => setLoaderHours(Number(e.target.value))}
              disabled={loaders === 0}
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none disabled:opacity-40"
              style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-color)" }}
            />
          </div>
        </div>

        {/* Extra services */}
        <div className="flex flex-wrap gap-4 pt-1">
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={loadingService}
              onChange={(e) => setLoadingService(e.target.checked)}
              className="rounded"
            />
            <span>Погрузочные работы на складе</span>
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={unloadingService}
              onChange={(e) => setUnloadingService(e.target.checked)}
              className="rounded"
            />
            <span>Разгрузочные работы на адресе</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => handleCalculate()}
          className="w-full py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition active:scale-98 flex items-center justify-center gap-2"
          style={{ backgroundColor: "var(--accent)" }}
        >
          <CalcIcon className="w-4 h-4" /> Рассчитать стоимость перевозки
        </button>
      </form>

      {/* Results Box */}
      {result && (
        <div
          className="mt-6 p-5 rounded-2xl border animate-in fade-in duration-300"
          style={{
            backgroundColor: "var(--bg-card)",
            borderColor: "var(--accent)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: "var(--border-color)" }}>
            <div>
              <span className="text-xs font-semibold text-zinc-400">Ориентировочная стоимость:</span>
              <div className="text-3xl font-black text-emerald-400">
                {result.total.toLocaleString("ru-RU")} ₽
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">
                Доставка: {result.routeCost.toLocaleString("ru-RU")} ₽ · Грузчики: {result.loaderCost.toLocaleString("ru-RU")} ₽ · Услуги: {result.servicesCost} ₽
              </div>
            </div>

            <div className="p-3 rounded-xl bg-black/20 text-xs">
              <div className="text-zinc-400 text-[11px]">Рекомендованный транспорт:</div>
              <div className="font-bold flex items-center gap-1.5 mt-0.5">
                <Truck className="w-4 h-4" style={{ color: "var(--accent)" }} />
                {result.recommendedVehicle}
              </div>
              <div className="text-[11px] text-zinc-400 mt-1">
                Объём груза: <strong>{result.volume} м³</strong>
              </div>
            </div>
          </div>

          {result.warnings.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Внимание по габаритам и весу:
              </div>
              {result.warnings.map((w, idx) => (
                <div key={idx}>• {w}</div>
              ))}
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleApply}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-lg flex items-center gap-2 transition hover:opacity-90 active:scale-95"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <Package className="w-4 h-4" />
              Создать заявку с этими параметрами
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
