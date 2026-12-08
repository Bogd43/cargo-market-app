import { pgTable, serial, text, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  role: text("role").notNull().default("customer"), // 'customer' | 'driver'
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  managerName: text("manager_name"),
  managerPhone: text("manager_phone"),
  avatar: text("avatar"),
  companyName: text("company_name"),
  inn: text("inn"),
  // Driver specific fields
  vehicleModel: text("vehicle_model"),
  vehiclePlate: text("vehicle_plate"),
  vehicleColor: text("vehicle_color"),
  vehicleType: text("vehicle_type").default("Фургон"), // Фургон, Тент, Изотерм, Рефрижератор, Бортовой
  vehicleCapacity: integer("vehicle_capacity").default(1500), // in kg
  vehicleDimensions: text("vehicle_dimensions").default("300 × 180 × 175"),
  vehicleVolume: real("vehicle_volume").default(9.5), // in m³
  rating: real("rating").default(5.0),
  reviewsCount: integer("reviews_count").default(0),
  isVerified: boolean("is_verified").default(true),
  statusNote: text("status_note").default("На линии, готов к рейсу"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const shipments = pgTable("shipments", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id"),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerManagerName: text("customer_manager_name"),
  customerManagerPhone: text("customer_manager_phone"),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  // Геокоординаты точки А (погрузка) и точки Б (выгрузка)
  originLat: real("origin_lat"),
  originLng: real("origin_lng"),
  destLat: real("dest_lat"),
  destLng: real("dest_lng"),
  cargo: text("cargo").notNull(),
  weight: integer("weight").notNull(), // in kg
  distance: integer("distance").notNull(), // in km
  length: integer("length"), // in cm
  width: integer("width"), // in cm
  height: integer("height"), // in cm
  pallets: integer("pallets").default(0),
  bodyType: text("body_type").default("Фургон"),
  loadType: text("load_type").default("Отдельная машина"),
  price: integer("price").notNull(), // in rubles
  pickupDate: text("pickup_date").notNull(),
  pickupTime: text("pickup_time").notNull(),
  paymentMethod: text("payment_method").default("Наличные"),
  vat: text("vat").default("Без НДС"),
  paymentDetails: text("payment_details"),
  status: text("status").default("open").notNull(), // open, driver_selected, loading, in_transit, delivered, completed, cancelled
  selectedDriverId: integer("selected_driver_id"),
  selectedDriverName: text("selected_driver_name"),
  selectedDriverPhone: text("selected_driver_phone"),
  selectedPrice: integer("selected_price"),
  selectedCar: text("selected_car"),
  selectedCarPlate: text("selected_car_plate"),
  trackingStep: integer("tracking_step").default(0), // 0: Опубликовано, 1: Водитель назначен, 2: Погрузка, 3: В пути, 4: Выгрузка, 5: Завершено
  trackingNotes: text("tracking_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").notNull(),
  driverId: integer("driver_id"),
  driverName: text("driver_name").notNull(),
  driverPhone: text("driver_phone").notNull(),
  driverManagerName: text("driver_manager_name"),
  driverManagerPhone: text("driver_manager_phone"),
  driverCar: text("driver_car"),
  driverCarPlate: text("driver_car_plate"),
  driverRating: real("driver_rating").default(5.0),
  price: integer("price").notNull(),
  eta: text("eta"),
  comment: text("comment"),
  status: text("status").default("pending").notNull(), // pending, accepted, rejected, completed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id"),
  fromUserId: integer("from_user_id"),
  fromRole: text("from_role").notNull(), // 'customer' | 'driver'
  fromName: text("from_name").notNull(),
  toUserId: integer("to_user_id"),
  toRole: text("to_role").notNull(), // 'customer' | 'driver'
  toName: text("to_name").notNull(),
  rating: integer("rating").notNull(), // 1 - 5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  forRole: text("for_role").notNull().default("all"), // 'all' | 'customer' | 'driver'
  forUserId: integer("for_user_id"),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").default("info").notNull(), // 'bid' | 'status' | 'order' | 'review' | 'system'
  isRead: boolean("is_read").default(false).notNull(),
  shipmentId: integer("shipment_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Shipment = typeof shipments.$inferSelect;
export type NewShipment = typeof shipments.$inferInsert;
export type Offer = typeof offers.$inferSelect;
export type NewOffer = typeof offers.$inferInsert;
export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;
export type AppNotification = typeof notifications.$inferSelect;
export type NewAppNotification = typeof notifications.$inferInsert;
