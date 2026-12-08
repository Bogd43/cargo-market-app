import { db } from "@/db";
import { shipments } from "@/db/schema";
import { eq } from "drizzle-orm";

export interface LatLng {
  lat: number;
  lng: number;
}

const USER_AGENT = "CargoMarketMiniApp/2.6 (logistics demo)";

/** Упрощённые варианты адреса: сначала полный, потом без «склад/терминал», затем город. */
function addressVariants(address: string): string[] {
  const clean = address.replace(/\s+/g, " ").trim();
  const parts = clean.split(",").map((p) => p.trim()).filter(Boolean);
  const variants = new Set<string>();
  variants.add(clean);
  if (parts.length >= 2) variants.add(parts.slice(0, 2).join(", "));
  if (parts.length >= 1) variants.add(parts[0]);
  return Array.from(variants);
}

/** Геокодинг адреса через OpenStreetMap Nominatim (бесплатно, без ключа). */
export async function geocodeAddress(address: string): Promise<LatLng | null> {
  if (!address) return null;
  for (const variant of addressVariants(address)) {
    try {
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("q", variant);
      url.searchParams.set("format", "json");
      url.searchParams.set("limit", "1");
      url.searchParams.set("countrycodes", "ru");
      url.searchParams.set("accept-language", "ru");

      const res = await fetch(url.toString(), {
        headers: { "User-Agent": USER_AGENT, "Accept-Language": "ru" },
        signal: AbortSignal.timeout(6000),
        cache: "no-store",
      });
      if (!res.ok) continue;
      const data = (await res.json()) as Array<{ lat: string; lon: string }>;
      if (Array.isArray(data) && data.length > 0) {
        const lat = Number(data[0].lat);
        const lng = Number(data[0].lon);
        if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
      }
    } catch {
      // timeout or network error — пробуем следующий вариант
    }
    // Nominatim просит не более 1 запроса в секунду
    await new Promise((r) => setTimeout(r, 1100));
  }
  return null;
}

/** Геокодирует точки А и Б заявки и сохраняет координаты в БД. */
export async function geocodeShipment(shipmentId: number) {
  const [s] = await db.select().from(shipments).where(eq(shipments.id, shipmentId));
  if (!s) return null;

  const updates: Partial<typeof shipments.$inferInsert> = {};
  if (s.originLat == null || s.originLng == null) {
    const a = await geocodeAddress(s.origin);
    if (a) {
      updates.originLat = a.lat;
      updates.originLng = a.lng;
    }
  }
  if (s.destLat == null || s.destLng == null) {
    const b = await geocodeAddress(s.destination);
    if (b) {
      updates.destLat = b.lat;
      updates.destLng = b.lng;
    }
  }

  if (Object.keys(updates).length > 0) {
    await db.update(shipments).set(updates).where(eq(shipments.id, shipmentId));
  }

  const [fresh] = await db.select().from(shipments).where(eq(shipments.id, shipmentId));
  return fresh;
}
