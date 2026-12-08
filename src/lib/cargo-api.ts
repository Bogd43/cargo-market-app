const API_URL = "https://" + "cargo-mini-app-api-sandbox" + ".lolololovsjshhh.workers.dev";
const TOKEN_KEY = "cargo_market_api_token";

export type CargoRole = "customer" | "driver";

export function getCargoToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function saveCargoToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearCargoToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export async function cargoApi<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getCargoToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Ошибка сервера: ${response.status}`);
  }

  return data as T;
}

export async function registerCargoUser(data: {
  name: string;
  phone: string;
  role: CargoRole;
  vehicle?: string;
}) {
  const result = await cargoApi<{
    token: string;
    user: {
      id: string;
      name: string;
      phone: string;
      role: CargoRole;
      vehicle: string | null;
    };
  }>("/api/register", {
    method: "POST",
    body: JSON.stringify(data),
  });

  saveCargoToken(result.token);
  return result.user;
}

export function getCargoUser() {
  return cargoApi("/api/me");
}

export function getCargoShipments(mine = false) {
  return cargoApi(`/api/shipments${mine ? "?mine=1" : ""}`);
}

export function createCargoShipment(data: {
  title: string;
  pickup_address: string;
  delivery_address: string;
  pickup_date: string;
  pickup_time: string;
  description?: string;
  cargo_dimensions?: string;
  price_hint?: number;
}) {
  return cargoApi("/api/shipments", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getCargoOffers(shipmentId?: string) {
  return cargoApi(
    `/api/offers${shipmentId ? `?shipment_id=${encodeURIComponent(shipmentId)}` : ""}`
  );
}

export function sendCargoOffer(data: {
  shipment_id: string;
  price: number;
  message?: string;
}) {
  return cargoApi("/api/offers", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function chooseCargoDriver(shipmentId: string, offerId: string) {
  return cargoApi(`/api/shipments/${shipmentId}/choose-driver`, {
    method: "POST",
    body: JSON.stringify({ offer_id: offerId }),
  });
}

export function getCargoHistory() {
  return cargoApi("/api/history");
}
