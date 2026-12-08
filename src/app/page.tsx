"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { CustomerDashboard } from "@/components/CustomerDashboard";
import { DriverDashboard } from "@/components/DriverDashboard";
import { ThemeSettingsModal } from "@/components/ThemeSettingsModal";
import { NotificationDrawer } from "@/components/NotificationDrawer";
import { OfferModal } from "@/components/OfferModal";
import { ReviewModal } from "@/components/ReviewModal";
import { ShipmentDetailsModal } from "@/components/ShipmentDetailsModal";
import { useTheme } from "@/context/ThemeContext";
import { Shipment, Offer, Review, AppNotification } from "@/db/schema";
import { sound } from "@/utils/sound";
import { X, Bell, Smartphone, Monitor, MoreVertical } from "lucide-react";

const cargoFetch = (input: RequestInfo | URL, init: RequestInit = {}) => {
  const headers = new Headers(init.headers);
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("cargo_market_api_token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(input, { ...init, headers });
};

export default function App() {
  const { viewMode, setViewMode } = useTheme();

  // Role State
  const [currentRole, setCurrentRole] = useState<"customer" | "driver">("customer");
  const [authenticated, setAuthenticated] = useState(false);
  const [registerName, setRegisterName] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerRole, setRegisterRole] = useState<"customer" | "driver">("customer");
  const [registerVehicle, setRegisterVehicle] = useState("Mercedes-Benz Vito");
  const [registerBusy, setRegisterBusy] = useState(false);
  const [registerError, setRegisterError] = useState("");

  // Tabs for each role
  const [customerTab, setCustomerTab] = useState<"orders" | "create" | "calc" | "profile">("orders");
  const [driverTab, setDriverTab] = useState<"catalog" | "my_trips" | "profile">("catalog");

  // Data States
  const [shipments, setShipments] = useState<(Shipment & { offersCount?: number })[]>([]);
  const [myOffers, setMyOffers] = useState<Offer[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Profile states
  const [customerProfile, setCustomerProfile] = useState({
    id: 1,
    name: "ООО «Логистик Сити» (Александр)",
    phone: "+7 (925) 345-67-89",
    companyName: "ООО «Логистик Сити»",
    inn: "7704839201",
    managerName: "Елена Воронина",
    managerPhone: "+7 (903) 111-22-33",
    rating: 4.9,
    reviewsCount: 14,
  });

  const [driverProfile, setDriverProfile] = useState({
    id: 2,
    name: "Богдан Ермаков",
    phone: "+7 (916) 777-33-22",
    managerName: "Диспетчер Андрей",
    managerPhone: "+7 (916) 555-44-33",
    vehicleModel: "Mercedes-Benz Vito Long",
    vehiclePlate: "А777СК 777",
    vehicleColor: "Белый металлик",
    vehicleType: "Фургон",
    vehicleCapacity: 1200,
    vehicleDimensions: "280 × 165 × 135",
    vehicleVolume: 6.2,
    rating: 4.95,
    reviewsCount: 38,
    isVerified: true,
    statusNote: "На линии в Москве, готов к срочной погрузке",
  });

  // Modal states
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [detailsShipment, setDetailsShipment] = useState<(Shipment & { offers?: Offer[]; reviews?: Review[] }) | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [offerShipment, setOfferShipment] = useState<Shipment | null>(null);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);

  const [reviewModalData, setReviewModalData] = useState<{
    isOpen: boolean;
    shipmentId: number;
    partnerName: string;
    toRole: "customer" | "driver";
    fromRole: "customer" | "driver";
  }>({
    isOpen: false,
    shipmentId: 0,
    partnerName: "",
    toRole: "driver",
    fromRole: "customer",
  });

  // Toast notification state
  const [toast, setToast] = useState<{ title: string; message: string; show: boolean } | null>(null);

  const showToast = (title: string, message: string) => {
    setToast({ title, message, show: true });
    sound.playNotification();
    setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, show: false } : null));
    }, 4500);
  };

  // Fetch all core data
  const fetchData = useCallback(async () => {
    try {
      // 1. Fetch shipments
      const resShipments = await cargoFetch("/api/shipments");
      const dataShipments = await resShipments.json();
      if (dataShipments.success) {
        setShipments(dataShipments.shipments || []);
      }

      // 2. Fetch driver profile
      const resDriver = await cargoFetch("/api/profile?role=driver");
      const dataDriver = await resDriver.json();
      if (dataDriver.success && dataDriver.user) {
        setDriverProfile((prev) => ({ ...prev, ...dataDriver.user }));
      }

      // 3. Fetch customer profile
      const resCust = await cargoFetch("/api/profile?role=customer");
      const dataCust = await resCust.json();
      if (dataCust.success && dataCust.user) {
        setCustomerProfile((prev) => ({ ...prev, ...dataCust.user }));
      }

      // 4. Fetch offers
      const resOffers = await cargoFetch("/api/offers");
      const dataOffers = await resOffers.json();
      if (dataOffers.success) {
        setMyOffers(dataOffers.offers || []);
      }

      // 5. Fetch reviews
      const resReviews = await cargoFetch("/api/reviews");
      const dataReviews = await resReviews.json();
      if (dataReviews.success) {
        setReviews(dataReviews.reviews || []);
      }

      // 6. Fetch notifications
      const resNotifs = await cargoFetch(`/api/notifications?role=${currentRole}`);
      const dataNotifs = await resNotifs.json();
      if (dataNotifs.success) {
        setNotifications(dataNotifs.notifications || []);
      }
    } catch (err) {
      console.error("Failed to fetch initial app data:", err);
    }
  }, [currentRole]);

  // Initial load
  useEffect(() => {
    let alive = true;
    (async () => {
      const token = localStorage.getItem("cargo_market_api_token");
      if (!token) return;
      try {
        const r = await cargoFetch("/api/profile");
        const d = await r.json();
        if (!r.ok || !d.success) { localStorage.removeItem("cargo_market_api_token"); return; }
        const role = (d.user?.role || "customer") as "customer" | "driver";
        if (!alive) return;
        setCurrentRole(role);
        setRegisterName(d.user?.name || "");
        setRegisterPhone(d.user?.phone || "");
        setAuthenticated(true);
        await fetchData();
      } catch { if (alive) setRegisterError("Не удалось связаться с тестовым API. Проверьте доступность Cloudflare."); }
    })();
    return () => { alive = false; };
  }, [fetchData]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault(); setRegisterBusy(true); setRegisterError("");
    try {
      const r = await cargoFetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: registerName.trim(), phone: registerPhone.trim(), role: registerRole, vehicle: registerRole === "driver" ? registerVehicle : undefined }) });
      const d = await r.json();
      if (!r.ok || !d.token) throw new Error(d.error || "Регистрация не прошла");
      localStorage.setItem("cargo_market_api_token", d.token);
      localStorage.setItem("cm_active_role", registerRole);
      setCurrentRole(registerRole); setAuthenticated(true); await fetchData();
    } catch (err) { setRegisterError(err instanceof Error ? err.message : "Не удалось зарегистрироваться"); }
    finally { setRegisterBusy(false); }
  };

  // Polling for live notification updates & bids every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      fetchData();
    }, 12000);
    return () => clearInterval(timer);
  }, [fetchData]);

  // Switch Role handler
  const handleSwitchRole = async () => {
    const nextRole = currentRole === "customer" ? "driver" : "customer";
    try {
      const roleRes = await cargoFetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: nextRole }) });
      const roleData = await roleRes.json();
      if (!roleRes.ok || !roleData.success) throw new Error(roleData.error || "Не удалось сменить роль");
      setCurrentRole(nextRole);
      localStorage.setItem("cm_active_role", nextRole);
    } catch (err) { showToast("Не удалось переключить роль", err instanceof Error ? err.message : "Ошибка API"); return; }
    sound.playClick();
    showToast(
      `Режим переключен на: ${nextRole === "customer" ? "Заказчик" : "Водитель"}`,
      nextRole === "customer"
        ? "Вы управляете заявками, ставками перевозчиков и оплатой"
        : "Вы просматриваете биржу грузов, делаете ставки и ведёте рейсы"
    );
  };

  // Open Shipment Details
  const handleOpenShipmentDetails = async (shipment: Shipment) => {
    sound.playClick();
    try {
      const res = await cargoFetch(`/api/shipments/${shipment.id}`);
      const data = await res.json();
      if (data.success) {
        setDetailsShipment(data.shipment);
        setIsDetailsOpen(true);
      } else {
        setDetailsShipment(shipment);
        setIsDetailsOpen(true);
      }
    } catch {
      setDetailsShipment(shipment);
      setIsDetailsOpen(true);
    }
  };

  // Create Shipment
  const handleCreateShipment = async (formData: Record<string, unknown>) => {
    const res = await cargoFetch("/api/shipments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || "Ошибка сохранения");
    }
    showToast("Заявка успешно опубликована! 📦", "Перевозчики уже видят ваш груз на бирже.");
    await fetchData();
  };

  // Driver submits offer
  const handleSubmitOffer = async (offerData: {
    shipmentId: number;
    price: number;
    eta: string;
    comment: string;
  }) => {
    const res = await cargoFetch("/api/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...offerData,
        driverId: driverProfile.id,
        driverName: driverProfile.name,
        driverPhone: driverProfile.phone,
        driverManagerName: driverProfile.managerName,
        driverManagerPhone: driverProfile.managerPhone,
        driverCar: driverProfile.vehicleModel,
        driverCarPlate: driverProfile.vehiclePlate,
        driverRating: driverProfile.rating,
      }),
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || "Ошибка отправки предложения");
    }
    showToast(
      "Ставка отправлена заказчику! 🤝",
      `Предложенная сумма: ${offerData.price.toLocaleString("ru-RU")} ₽. Заказчик получит уведомление.`
    );
    await fetchData();
  };

  // Customer selects a driver offer
  const handleSelectDriverOffer = async (offerId: number) => {
    const res = await cargoFetch(`/api/offers/${offerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "accept" }),
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || "Ошибка утверждения перевозчика");
    }
    showToast("Перевозчик утверждён! 🎉", "Водитель оповещён и готовится к подаче автомобиля.");
    setIsDetailsOpen(false);
    await fetchData();
  };

  // Update Shipment Status (by driver or customer)
  const handleUpdateShipmentStatus = async (
    status: string,
    trackingStep: number,
    notes?: string
  ) => {
    if (!detailsShipment) return;
    const res = await cargoFetch(`/api/shipments/${detailsShipment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, trackingStep, trackingNotes: notes }),
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || "Ошибка обновления статуса");
    }
    showToast("Статус рейса обновлён! 🚚", notes || `Статус изменён на: ${status}`);
    // Refresh modal and main list
    const updatedRes = await cargoFetch(`/api/shipments/${detailsShipment.id}`);
    const updatedData = await updatedRes.json();
    if (updatedData.success) {
      setDetailsShipment(updatedData.shipment);
    }
    await fetchData();
  };

  // Submit Review
  const handleSubmitReview = async (reviewData: {
    shipmentId: number;
    rating: number;
    comment: string;
    toName: string;
    toRole: "customer" | "driver";
    fromRole: "customer" | "driver";
  }) => {
    const res = await cargoFetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...reviewData,
        fromName: currentRole === "customer" ? customerProfile.name : driverProfile.name,
      }),
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || "Не удалось отправить отзыв");
    }
    showToast("Отзыв опубликован! ⭐", "Спасибо за оценку качества работы партнёра.");
    await fetchData();
  };

  // Save Profile (customer or driver)
  const handleSaveProfile = async (formData: Record<string, unknown>) => {
    const res = await cargoFetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || "Ошибка сохранения");
    }
    await fetchData();
  };

  // Notifications operations
  const handleMarkAllNotifsRead = async () => {
    await cargoFetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "read_all", role: currentRole }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleMarkNotifRead = async (id: number) => {
    await cargoFetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleClearNotifs = async () => {
    await cargoFetch(`/api/notifications?role=${currentRole}`, { method: "DELETE" });
    setNotifications([]);
  };

  const handleSimulateNotification = async () => {
    if (currentRole === "customer") {
      const res = await cargoFetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          forRole: "customer",
          title: "Новый отклик от водителя Газели! 🚚",
          message: "Водитель Сергей предложил 18 500 ₽ за перевозку по Москве. Готов выехать через 30 мин.",
          type: "bid",
        }),
      });
      const data = await res.json();
      if (data.success && data.notification) {
        setNotifications((prev) => [data.notification, ...prev]);
        showToast(data.notification.title, data.notification.message);
      }
    } else {
      const res = await cargoFetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          forRole: "driver",
          title: "Срочный груз в вашем районе! 📦",
          message: "Москва → Калуга (800 кг, коробки, оплата 16 000 ₽ на выгрузке). Требуется фургон Vito.",
          type: "order",
        }),
      });
      const data = await res.json();
      if (data.success && data.notification) {
        setNotifications((prev) => [data.notification, ...prev]);
        showToast(data.notification.title, data.notification.message);
      }
    }
  };

  const unreadNotifsCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-amber-500/30">
      {!authenticated && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050914] p-4">
          <form onSubmit={handleRegister} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#101827] p-6 text-white shadow-2xl">
            <div className="mb-1 text-xs font-bold uppercase tracking-[0.24em] text-amber-400">Cargo Market · Sandbox</div>
            <h1 className="mb-2 text-2xl font-black">Начните работу</h1>
            <p className="mb-5 text-sm text-slate-400">Создайте профиль в тестовой базе. Реальные данные production не затрагиваются.</p>
            <label className="mb-3 block text-sm">Имя<input required minLength={2} value={registerName} onChange={e=>setRegisterName(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-[#080e18] px-3 py-3 outline-none focus:border-amber-400" placeholder="Ваше имя" /></label>
            <label className="mb-3 block text-sm">Телефон<input required value={registerPhone} onChange={e=>setRegisterPhone(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-[#080e18] px-3 py-3 outline-none focus:border-amber-400" placeholder="+7 900 000-00-00" /></label>
            <label className="mb-3 block text-sm">Работаю как<select value={registerRole} onChange={e=>setRegisterRole(e.target.value as "customer"|"driver")} className="mt-1 w-full rounded-xl border border-white/10 bg-[#080e18] px-3 py-3"><option value="customer">Заказчик</option><option value="driver">Перевозчик</option></select></label>
            {registerRole === "driver" && <label className="mb-4 block text-sm">Автомобиль<input value={registerVehicle} onChange={e=>setRegisterVehicle(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-[#080e18] px-3 py-3" /></label>}
            {registerError && <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{registerError}</div>}
            <button disabled={registerBusy} className="w-full rounded-xl bg-amber-400 px-4 py-3 font-black text-black disabled:opacity-50">{registerBusy ? "Создаём профиль…" : "Войти в Cargo Market"}</button>
            <p className="mt-3 text-center text-[11px] text-slate-500">Тестовый контур · Sandbox API</p>
          </form>
        </div>
      )}
      {/* Toast popup */}
      {toast && toast.show && (
        <div className="fixed top-4 right-4 z-50 max-w-sm p-4 rounded-2xl shadow-2xl border bg-black/90 text-white backdrop-blur-md animate-in slide-in-from-top-4 duration-300 flex items-start gap-3 border-amber-500/50">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
            <Bell className="w-5 h-5 animate-bounce" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-xs truncate text-amber-300">{toast.title}</h4>
            <p className="text-xs text-zinc-300 leading-snug mt-0.5">{toast.message}</p>
          </div>
          <button
            onClick={() => setToast((prev) => (prev ? { ...prev, show: false } : null))}
            className="text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Top Header */}
      <Header
        currentRole={currentRole}
        onSwitchRole={handleSwitchRole}
        unreadCount={unreadNotifsCount}
        onOpenNotifications={() => {
          sound.playClick();
          setIsNotificationsOpen(true);
        }}
        onOpenProfile={() => {
          sound.playClick();
          if (currentRole === "customer") setCustomerTab("profile");
          else setDriverTab("profile");
        }}
        activeTab={currentRole === "customer" ? customerTab : driverTab}
      />

      {/* View Mode Bar for Desktop users (allows easily toggling between Telegram Mini App & Wide Desktop) */}
      <div
        className="px-4 py-2 border-b flex items-center justify-between text-xs backdrop-blur-md transition-colors"
        style={{
          backgroundColor: "rgba(var(--bg-surface-rgb, 19, 29, 51), 0.6)",
          borderColor: "var(--border-color)",
          color: "var(--text-secondary)",
        }}
      >
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">Режим интерфейса:</span>
            <div className="flex rounded-xl p-0.5 bg-black/20 border" style={{ borderColor: "var(--border-color)" }}>
              <button
                onClick={() => setViewMode("desktop")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] transition ${
                  viewMode === "desktop" ? "bg-amber-500 text-white shadow" : "hover:text-white"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Рабочий стол</span>
              </button>
              <button
                onClick={() => setViewMode("telegram")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] transition ${
                  viewMode === "telegram" ? "bg-amber-500 text-white shadow" : "hover:text-white"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Telegram Mini App</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSimulateNotification}
              className="text-[11px] font-semibold text-amber-400 hover:underline flex items-center gap-1"
              title="Проверить работу пуш-уведомлений и звука"
            >
              🔔 Проверить пуш
            </button>
          </div>
        </div>
      </div>

      {/* Main Body: Desktop OR Telegram Bezel Container */}
      <main className="flex-1 w-full flex justify-center pt-4 pb-32 px-2 sm:px-4">
        {viewMode === "telegram" ? (
          /* Telegram Mini App Simulator Phone Frame */
          <div data-view="telegram" className="w-full max-w-[480px] my-2 rounded-[38px] border-4 border-zinc-700/60 shadow-[0_25px_70px_rgba(0,0,0,0.65)] overflow-hidden bg-black/40 backdrop-blur-md">
            {/* Telegram Header Bezel */}
            <div
              className="px-4 py-2.5 border-b flex items-center justify-between text-xs select-none"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
              }}
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-400 font-semibold">Закрыть</span>
              </div>
              <div className="text-center font-bold text-xs truncate">
                Cargo Market Mini App
                <div className="text-[9px] text-zinc-400 font-normal">bot • WebApp</div>
              </div>
              <div className="flex items-center gap-2">
                <MoreVertical className="w-4 h-4 text-zinc-400" />
              </div>
            </div>

            {/* Mobile App Scrollable Content */}
            <div className="p-4 space-y-4">
              {currentRole === "customer" ? (
                <CustomerDashboard
                  shipments={shipments}
                  customerProfile={customerProfile}
                  onSaveProfile={handleSaveProfile}
                  onCreateShipment={handleCreateShipment}
                  onOpenShipmentDetails={handleOpenShipmentDetails}
                  reviews={reviews.filter((r) => r.toRole === "customer")}
                  activeTab={customerTab}
                  setActiveTab={setCustomerTab}
                />
              ) : (
                <DriverDashboard
                  shipments={shipments}
                  myOffers={myOffers}
                  driverProfile={driverProfile}
                  onSaveProfile={handleSaveProfile}
                  onOpenShipmentDetails={handleOpenShipmentDetails}
                  onOpenOfferModal={(shipment) => {
                    setOfferShipment(shipment);
                    setIsOfferModalOpen(true);
                  }}
                  onUpdateShipmentStatus={async (shipmentId, status, step, note) => {
                    await cargoFetch(`/api/shipments/${shipmentId}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ status, trackingStep: step, trackingNotes: note }),
                    });
                    showToast("Статус обновлён! 🚚", note || "Рейс переведён на следующий этап");
                    await fetchData();
                  }}
                  onOpenReviewModal={(shipmentId, partnerName) => {
                    setReviewModalData({
                      isOpen: true,
                      shipmentId,
                      partnerName,
                      toRole: "customer",
                      fromRole: "driver",
                    });
                  }}
                  reviews={reviews.filter((r) => r.toRole === "driver")}
                  activeTab={driverTab}
                  setActiveTab={setDriverTab}
                />
              )}
            </div>

          </div>
        ) : (
          /* Full Wide Responsive Desktop Terminal */
          <div data-view="desktop" className="w-full max-w-7xl mx-auto py-2">
            {currentRole === "customer" ? (
              <CustomerDashboard
                shipments={shipments}
                customerProfile={customerProfile}
                onSaveProfile={handleSaveProfile}
                onCreateShipment={handleCreateShipment}
                onOpenShipmentDetails={handleOpenShipmentDetails}
                reviews={reviews.filter((r) => r.toRole === "customer")}
                activeTab={customerTab}
                setActiveTab={setCustomerTab}
              />
            ) : (
              <DriverDashboard
                shipments={shipments}
                myOffers={myOffers}
                driverProfile={driverProfile}
                onSaveProfile={handleSaveProfile}
                onOpenShipmentDetails={handleOpenShipmentDetails}
                onOpenOfferModal={(shipment) => {
                  setOfferShipment(shipment);
                  setIsOfferModalOpen(true);
                }}
                onUpdateShipmentStatus={async (shipmentId, status, step, note) => {
                  await cargoFetch(`/api/shipments/${shipmentId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status, trackingStep: step, trackingNotes: note }),
                  });
                  showToast("Статус обновлён! 🚚", note || "Рейс переведён на следующий этап");
                  await fetchData();
                }}
                onOpenReviewModal={(shipmentId, partnerName) => {
                  setReviewModalData({
                    isOpen: true,
                    shipmentId,
                    partnerName,
                    toRole: "customer",
                    fromRole: "driver",
                  });
                }}
                reviews={reviews.filter((r) => r.toRole === "driver")}
                activeTab={driverTab}
                setActiveTab={setDriverTab}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        className="border-t py-4 pb-28 px-4 text-center text-xs transition-colors"
        style={{
          borderColor: "var(--border-color)",
          color: "var(--text-muted)",
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            Cargo Market Mini App & Terminal · v2.5 Next.js & PostgreSQL
          </div>
          <div className="flex items-center gap-3">
            <span>Роль: {currentRole === "customer" ? "Заказчик грузов" : "Перевозчик (Mercedes Vito / Газель)"}</span>
            <span>•</span>
            <button onClick={handleSwitchRole} className="text-amber-400 hover:underline">
              Сменить профиль
            </button>
          </div>
        </div>
      </footer>

      {/* Фиксированное нижнее меню (главная навигация мини-аппа) */}
      <BottomNav
        currentRole={currentRole}
        customerTab={customerTab}
        setCustomerTab={setCustomerTab}
        driverTab={driverTab}
        setDriverTab={setDriverTab}
        unreadCount={unreadNotifsCount}
        onOpenNotifications={() => {
          sound.playClick();
          setIsNotificationsOpen(true);
        }}
        variant={viewMode}
      />

      {/* Modals */}
      <ThemeSettingsModal />

      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllRead={handleMarkAllNotifsRead}
        onMarkRead={handleMarkNotifRead}
        onClear={handleClearNotifs}
        onSimulateNotification={handleSimulateNotification}
        currentRole={currentRole}
      />

      <OfferModal
        isOpen={isOfferModalOpen}
        onClose={() => setIsOfferModalOpen(false)}
        shipment={offerShipment}
        onSubmitOffer={handleSubmitOffer}
        driverProfile={driverProfile}
      />

      <ReviewModal
        isOpen={reviewModalData.isOpen}
        onClose={() => setReviewModalData((prev) => ({ ...prev, isOpen: false }))}
        onSubmitReview={handleSubmitReview}
        shipmentId={reviewModalData.shipmentId}
        partnerName={reviewModalData.partnerName}
        toRole={reviewModalData.toRole}
        fromRole={reviewModalData.fromRole}
      />

      <ShipmentDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        shipment={detailsShipment}
        currentRole={currentRole}
        currentDriverPhone={driverProfile.phone}
        onSelectDriverOffer={handleSelectDriverOffer}
        onUpdateShipmentStatus={handleUpdateShipmentStatus}
        onOpenReviewModal={(shipmentId, partnerName, toRole) => {
          setReviewModalData({
            isOpen: true,
            shipmentId,
            partnerName,
            toRole,
            fromRole: currentRole,
          });
        }}
        onOpenOfferModal={(s) => {
          setIsDetailsOpen(false);
          setOfferShipment(s);
          setIsOfferModalOpen(true);
        }}
      />
    </div>
  );
}
