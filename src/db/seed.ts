import { db } from "./index";
import { users, shipments, offers, reviews, notifications } from "./schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  // Check if already seeded
  try {
    const existingShipments = await db.select().from(shipments).limit(1);
    if (existingShipments.length > 0) {
      return { message: "Database already contains data" };
    }
  } catch {
    // tables might not exist yet or empty
  }

  // 1. Create Default Customer & Driver
  const [customerUser] = await db
    .insert(users)
    .values({
      role: "customer",
      name: "ООО «Логистик Сити» (Александр)",
      phone: "+7 (925) 345-67-89",
      email: "logistics@market-cargo.ru",
      managerName: "Елена Воронина",
      managerPhone: "+7 (903) 111-22-33",
      avatar: "🏢",
      companyName: "ООО «Логистик Сити»",
      inn: "7704839201",
      rating: 4.9,
      reviewsCount: 14,
      isVerified: true,
      statusNote: "Регулярные отправки по РФ и МО",
    })
    .returning();

  const [driverUser] = await db
    .insert(users)
    .values({
      role: "driver",
      name: "Богдан Ермаков",
      phone: "+7 (916) 777-33-22",
      email: "b.ermakov@transport.ru",
      managerName: "Диспетчер Андрей",
      managerPhone: "+7 (916) 555-44-33",
      avatar: "🚚",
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
    })
    .returning();

  // 2. Insert Seed Shipments
  const today = new Date();
  const formatPickupDate = (offsetDays: number) => {
    const d = new Date(today.getTime() + offsetDays * 86400000);
    return d.toISOString().split("T")[0];
  };

  const [s1] = await db
    .insert(shipments)
    .values({
      customerId: customerUser.id,
      customerName: customerUser.name,
      customerPhone: customerUser.phone,
      customerManagerName: customerUser.managerName,
      customerManagerPhone: customerUser.managerPhone,
      origin: "Москва, Складской терминал Коледино",
      destination: "Санкт-Петербург, Логистический парк Шушары",
      cargo: "Товары для маркетплейса (одежда, упаковка в коробках)",
      weight: 1100,
      distance: 710,
      length: 240,
      width: 140,
      height: 130,
      pallets: 3,
      bodyType: "Фургон",
      loadType: "Отдельная машина",
      price: 48000,
      pickupDate: formatPickupDate(1),
      pickupTime: "10:00",
      paymentMethod: "Безналичный расчёт",
      vat: "Без НДС",
      paymentDetails: "Оплата 50% при погрузке, 50% после выгрузки по ТТН",
      status: "open",
      trackingStep: 0,
      trackingNotes: "Требуется аккуратная фиксация коробок ремнями",
    })
    .returning();

  const [s2] = await db
    .insert(shipments)
    .values({
      customerId: customerUser.id,
      customerName: customerUser.name,
      customerPhone: customerUser.phone,
      customerManagerName: customerUser.managerName,
      customerManagerPhone: customerUser.managerPhone,
      origin: "Москва, ул. Тверская 12",
      destination: "Подольск, Промышленный проезд 4",
      cargo: "Офисная корпусная мебель и оргтехника (разобранная)",
      weight: 420,
      distance: 42,
      length: 220,
      width: 110,
      height: 110,
      pallets: 0,
      bodyType: "Фургон",
      loadType: "Отдельная машина",
      price: 8500,
      pickupDate: formatPickupDate(0),
      pickupTime: "14:30",
      paymentMethod: "Перевод на карту",
      vat: "Без НДС",
      paymentDetails: "Оплата сразу при вручении документов",
      status: "driver_selected",
      selectedDriverId: driverUser.id,
      selectedDriverName: driverUser.name,
      selectedDriverPhone: driverUser.phone,
      selectedPrice: 8500,
      selectedCar: driverUser.vehicleModel,
      selectedCarPlate: driverUser.vehiclePlate,
      trackingStep: 2, // На погрузке
      trackingNotes: "Водитель подъехал к пандусу, идёт погрузка коробок",
    })
    .returning();

  const [s3] = await db
    .insert(shipments)
    .values({
      customerId: customerUser.id,
      customerName: "ИП Смирнов А.В.",
      customerPhone: "+7 (903) 765-43-21",
      customerManagerName: "Олег Макаров",
      customerManagerPhone: "+7 (903) 888-99-00",
      origin: "Казань, ул. Родины 7",
      destination: "Нижний Новгород, Московское шоссе 105",
      cargo: "Промышленные запчасти и комплектующие станков",
      weight: 850,
      distance: 395,
      length: 190,
      width: 120,
      height: 115,
      pallets: 2,
      bodyType: "Изотерм",
      loadType: "Отдельная машина",
      price: 27500,
      pickupDate: formatPickupDate(2),
      pickupTime: "09:00",
      paymentMethod: "Банковский счёт",
      vat: "НДС включён в стоимость",
      paymentDetails: "Предоплата 30%, остаток в течение 3 рабочих дней",
      status: "open",
      trackingStep: 0,
    })
    .returning();

  const [s4] = await db
    .insert(shipments)
    .values({
      customerId: customerUser.id,
      customerName: "СтройТрейд Центр",
      customerPhone: "+7 (918) 222-11-44",
      customerManagerName: "Игорь",
      customerManagerPhone: "+7 (918) 333-22-55",
      origin: "Краснодар, Ростовское шоссе 23",
      destination: "Ростов-на-Дону, ул. Доватора 154",
      cargo: "Строительные смеси и отделочные профили в стрейче",
      weight: 1200,
      distance: 275,
      length: 250,
      width: 130,
      height: 120,
      pallets: 2,
      bodyType: "Тент",
      loadType: "Отдельная машина",
      price: 22000,
      pickupDate: formatPickupDate(3),
      pickupTime: "11:00",
      paymentMethod: "Безналичный расчёт",
      vat: "Без НДС",
      paymentDetails: "По факту выгрузки и подписания акта",
      status: "open",
      trackingStep: 0,
    })
    .returning();

  const [s5] = await db
    .insert(shipments)
    .values({
      customerId: customerUser.id,
      customerName: "ООО «ТехноПарк»",
      customerPhone: customerUser.phone,
      customerManagerName: customerUser.managerName,
      customerManagerPhone: customerUser.managerPhone,
      origin: "Москва, Варшавское шоссе 141",
      destination: "Тула, Одоевское шоссе 67",
      cargo: "Электрооборудование в деревянной обрешётке",
      weight: 650,
      distance: 180,
      length: 180,
      width: 100,
      height: 100,
      pallets: 1,
      bodyType: "Фургон",
      loadType: "Отдельная машина",
      price: 14500,
      pickupDate: formatPickupDate(-2),
      pickupTime: "12:00",
      paymentMethod: "Перевод на карту",
      vat: "Без НДС",
      paymentDetails: "Оплачено полностью",
      status: "completed",
      selectedDriverId: driverUser.id,
      selectedDriverName: driverUser.name,
      selectedDriverPhone: driverUser.phone,
      selectedPrice: 14500,
      selectedCar: driverUser.vehicleModel,
      selectedCarPlate: driverUser.vehiclePlate,
      trackingStep: 5,
      trackingNotes: "Груз успешно доставлен и передан заказчику",
    })
    .returning();

  // 3. Insert Driver Offers/Bids
  await db.insert(offers).values([
    {
      shipmentId: s1.id,
      driverId: driverUser.id,
      driverName: driverUser.name,
      driverPhone: driverUser.phone,
      driverManagerName: driverUser.managerName,
      driverManagerPhone: driverUser.managerPhone,
      driverCar: driverUser.vehicleModel,
      driverCarPlate: driverUser.vehiclePlate,
      driverRating: 4.95,
      price: 46500,
      eta: "Готов подать машину завтра к 09:30",
      comment: "Постоянный маршрут М-11, чистый фургон, есть ремни крепления.",
      status: "pending",
    },
    {
      shipmentId: s1.id,
      driverId: null,
      driverName: "Виктор Смирнов (Газель Next)",
      driverPhone: "+7 (905) 666-44-22",
      driverManagerName: "Автопарк Смирнов",
      driverManagerPhone: "+7 (905) 111-00-99",
      driverCar: "Газель Next изотерм",
      driverCarPlate: "В543ОР 799",
      driverRating: 4.8,
      price: 48000,
      eta: "Подача завтра в 10:00",
      comment: "Опытный экспедитор, гидроборт отсутствует, загрузка задняя.",
      status: "pending",
    },
    {
      shipmentId: s2.id,
      driverId: driverUser.id,
      driverName: driverUser.name,
      driverPhone: driverUser.phone,
      driverManagerName: driverUser.managerName,
      driverManagerPhone: driverUser.managerPhone,
      driverCar: driverUser.vehicleModel,
      driverCarPlate: driverUser.vehiclePlate,
      driverRating: 4.95,
      price: 8500,
      eta: "Подан на погрузку",
      comment: "Всё закреплено, помощь в расстановке.",
      status: "accepted",
    },
    {
      shipmentId: s3.id,
      driverId: null,
      driverName: "Дмитрий Волков (Ford Transit)",
      driverPhone: "+7 (927) 444-12-88",
      driverCar: "Ford Transit L3H2",
      driverCarPlate: "М890ВЕ 116",
      driverRating: 4.9,
      price: 26000,
      eta: "Подача через день в 08:30",
      comment: "Быстрая доставка без перегрузов, договор и чеки предоставлю.",
      status: "pending",
    },
  ]);

  // 4. Insert Reviews
  await db.insert(reviews).values([
    {
      shipmentId: s5.id,
      fromUserId: customerUser.id,
      fromRole: "customer",
      fromName: "ООО «Логистик Сити»",
      toUserId: driverUser.id,
      toRole: "driver",
      toName: driverUser.name,
      rating: 5,
      comment:
        "Отличный перевозчик! Богдан приехал вовремя, бережно загрузил оборудование, доставил в Тулу без единой царапины. Будем обращаться регулярно!",
    },
    {
      shipmentId: s5.id,
      fromUserId: driverUser.id,
      fromRole: "driver",
      fromName: driverUser.name,
      toUserId: customerUser.id,
      toRole: "customer",
      toName: "ООО «Логистик Сити»",
      rating: 5,
      comment:
        "Замечательный заказчик! Груз был готов к погрузке ровно в срок, чёткие инструкции, моментальная оплата на выгрузке. 5 из 5!",
    },
  ]);

  // 5. Insert Notifications
  await db.insert(notifications).values([
    {
      forRole: "customer",
      forUserId: customerUser.id,
      title: "Новый отклик на перевозку!",
      message: `Водитель ${driverUser.name} предложил 46 500 ₽ по маршруту Москва → Санкт-Петербург`,
      type: "bid",
      isRead: false,
      shipmentId: s1.id,
    },
    {
      forRole: "customer",
      forUserId: customerUser.id,
      title: "Статус рейса обновлён",
      message: `Рейс в Подольск: Водитель прибыл на погрузку и начал размещение груза`,
      type: "status",
      isRead: false,
      shipmentId: s2.id,
    },
    {
      forRole: "driver",
      forUserId: driverUser.id,
      title: "Ваше предложение принято!",
      message: `Заказчик ООО «Логистик Сити» утвердил вас на рейс Москва → Подольск (8 500 ₽)`,
      type: "bid",
      isRead: false,
      shipmentId: s2.id,
    },
    {
      forRole: "driver",
      forUserId: driverUser.id,
      title: "Новый подходящий груз рядом",
      message: `Москва → Тула (Электрооборудование, 650 кг) — соответствует параметрам вашего Vito!`,
      type: "order",
      isRead: true,
      shipmentId: s5.id,
    },
    {
      forRole: "all",
      title: "Добро пожаловать в Cargo Market v2.5!",
      message: "Обновлён дизайн, разделены кабинеты Заказчика и Перевозчика, добавлены темы оформления рабочего стола.",
      type: "system",
      isRead: true,
    },
  ]);

  return { message: "Seed completed successfully" };
}
