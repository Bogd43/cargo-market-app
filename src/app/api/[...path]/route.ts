import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const API = "https://cargo-mini-app-api-sandbox.lolololovsjshhh.workers.dev";
type AnyRecord = Record<string, any>;
const json = (body: AnyRecord, status = 200) => NextResponse.json(body, { status });
async function upstream(path: string, method = "GET", body?: unknown, auth?: string) {
  const headers = new Headers({ "Content-Type": "application/json" });
  if (auth) headers.set("Authorization", auth);
  const r = await fetch(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), cache: "no-store" });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data: data as AnyRecord };
}
function userShape(u: AnyRecord = {}) { return { id: u.id, name: u.name, phone: u.phone, role: u.role, vehicleModel: u.vehicle || u.vehicle_model || null, vehicleCapacity: u.vehicle_capacity ?? 800, vehicleDimensions: u.vehicle_dimensions ?? "250 × 125 × 123", vehicleVolume: u.vehicle_volume ?? 5, rating: u.rating ?? 5, reviewsCount: u.reviews_count ?? 0, isVerified: !!u.is_verified }; }
function shipmentShape(s: AnyRecord = {}) { return { ...s, id: Number(s.id), customerId: s.customer_id, customerName: s.customer_name || s.name || "Заказчик", customerPhone: s.customer_phone || "", origin: s.pickup_address || s.origin || "", destination: s.delivery_address || s.destination || "", cargo: s.title || s.cargo || s.description || "Груз", weight: Number(s.weight || 0), distance: Number(s.distance || 0), price: Number(s.price || s.price_hint || 0), pickupDate: s.pickup_date || s.pickupDate || "", pickupTime: s.pickup_time || pickupTime(s.pickup_date), status: s.status || "open", trackingStep: s.tracking_step || 0, offersCount: s.offers_count || 0, bodyType: s.body_type || "Фургон", loadType: s.load_type || "Отдельная машина", paymentMethod: s.payment_method || "Наличные", vat: s.vat || "Без НДС", length: s.length, width: s.width, height: s.height, pallets: s.pallets || 0 }; }
function pickupTime(v: string) { return v && v.includes("T") ? v.split("T")[1].slice(0,5) : "09:00"; }
async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await ctx.params; const p = "/" + parts.join("/"); const q = req.nextUrl.search;
  const auth = req.headers.get("authorization") || undefined; const method = req.method;
  let body: AnyRecord = {}; if (!["GET","HEAD"].includes(method)) body = await req.json().catch(() => ({}));

  if (p === "/health") { const r = await upstream("/health"); return json(r.data, r.status); }
  if (p === "/register" && method === "POST") { const r = await upstream("/api/register", "POST", { name: body.name, phone: body.phone, role: body.role, vehicle: body.vehicle || undefined }); return json(r.data, r.status); }
  if (p === "/profile" && method === "GET") { const r = await upstream("/api/me", "GET", undefined, auth); return json({ ...r.data, success: r.status < 400, user: userShape(r.data.user || r.data) }, r.status); }
  if (p === "/profile" && method === "POST") { const role = body.role || req.nextUrl.searchParams.get("role"); if (role !== "customer" && role !== "driver") return json({ success:false, error:"Sandbox API пока поддерживает смену роли, но не редактирование остальных полей профиля." },501); const r = await upstream("/api/me/role", "POST", { role }, auth); return json({ ...r.data, success: r.status < 400 }, r.status); }
  if (p === "/notifications") return json({ success: true, notifications: [] });
  if (p === "/reviews" && method === "GET") return json({ success: true, reviews: [] });
  if (p === "/reviews" && method === "POST") { const r = await upstream("/api/shipments/"+body.shipmentId+"/reviews", "POST", { rating: body.rating, comment: body.comment, to_role: body.toRole, to_name: body.toName }, auth); return json({ success: r.status < 400, ...r.data }, r.status); }
  if (p === "/shipments" && method === "GET") {
    const me = await upstream("/api/me", "GET", undefined, auth); const role = me.data.user?.role || me.data.role;
    const target = role === "customer" ? "/api/shipments?mine=1" : "/api/shipments";
    const r = await upstream(target, "GET", undefined, auth); const arr = Array.isArray(r.data.shipments) ? r.data.shipments : Array.isArray(r.data) ? r.data : [];
    return json({ ...r.data, success: r.status < 400, shipments: arr.map(shipmentShape), ...(!r.status || r.status >= 400 ? { error: r.data.error } : {}) }, r.status);
  }
  if (p === "/shipments" && method === "POST") {
    const payload = { title: body.cargo || body.title, description: body.description || body.cargo, pickup_address: body.origin || body.pickup_address, delivery_address: body.destination || body.delivery_address, pickup_date: body.pickupDate || body.pickup_date, pickup_time: body.pickupTime || body.pickup_time, weight: Number(body.weight || 0), price: Number(body.price || body.price_hint || 0), distance: Number(body.distance || 0), cargo_dimensions: [body.length,body.width,body.height].filter(Boolean).join(" × "), payment_method: body.paymentMethod || body.payment_method, vat: body.vat, body_type: body.bodyType || body.body_type, load_type: body.loadType || body.load_type, pallets: body.pallets || 0 };
    const r = await upstream("/api/shipments", "POST", payload, auth); return json({ ...r.data, success: r.status < 400, shipment: shipmentShape(r.data.shipment || r.data) }, r.status);
  }
  if (p === "/offers" && method === "GET") {
    const sid = req.nextUrl.searchParams.get("shipment_id");
    if (sid) { const r = await upstream(`/api/offers?shipment_id=${encodeURIComponent(sid)}`, "GET", undefined, auth); return json({ success: r.status < 400, offers: r.data.offers || [], ...r.data }, r.status); }
    const me = await upstream("/api/me", "GET", undefined, auth); const role = me.data.user?.role || me.data.role;
    if (role === "driver") { const r = await upstream("/api/offers", "GET", undefined, auth); return json({ success: r.status < 400, offers: r.data.offers || [], ...r.data }, r.status); }
    const own = await upstream("/api/shipments?mine=1", "GET", undefined, auth); const shipments = own.data.shipments || []; const all: AnyRecord[] = [];
    for (const s of shipments) { const r = await upstream(`/api/offers?shipment_id=${s.id}`, "GET", undefined, auth); all.push(...(r.data.offers || [])); }
    return json({ success: true, offers: all });
  }
  if (p === "/offers" && method === "POST") { const r = await upstream("/api/offers", "POST", { shipment_id: body.shipment_id || body.shipmentId, price: body.price, message: body.message || body.comment || "", eta: body.eta }, auth); return json({ success: r.status < 400, ...r.data }, r.status); }
  const shipMatch = p.match(/^\/shipments\/(\d+)(?:\/(.+))?$/);
  if (shipMatch) { const id = shipMatch[1], action = shipMatch[2];
    if (method === "GET" && action === "contacts") { const r = await upstream(`/api/shipments/${id}/contacts`, "GET", undefined, auth); return json({ success: r.status < 400, ...r.data }, r.status); }
    if (method === "GET") { const me = await upstream("/api/me", "GET", undefined, auth); const role = me.data.user?.role || me.data.role; const list = await upstream(role === "customer" ? "/api/shipments?mine=1" : "/api/shipments", "GET", undefined, auth); const raw = (list.data.shipments || []).find((s: AnyRecord) => String(s.id) === id); if (!raw) return json({ success:false, error:"Заявка не найдена в доступном списке" },404); const offers = role === "customer" ? await upstream(`/api/offers?shipment_id=${id}`,"GET",undefined,auth) : {data:{offers:[]},status:200}; return json({success:true,shipment:{...shipmentShape(raw),offers:offers.data.offers||[]}}); }
    if (method === "PATCH" && !action) { const status = body.status; let endpoint = ""; if (["loading","in_transit"].includes(status)) endpoint="start"; else if (["delivered","driver_completed"].includes(status)) endpoint="driver-complete"; else if (["completed"].includes(status)) endpoint="confirm"; else return json({success:false,error:"Этот переход статуса не поддерживается сервером"},400); const r=await upstream(`/api/shipments/${id}/${endpoint}`,"POST",{notes:body.trackingNotes},auth); return json({success:r.status<400,...r.data},r.status); }
    if (method === "DELETE") { const r=await upstream(`/api/shipments/${id}`,"DELETE",undefined,auth); return json({success:r.status<400,...r.data},r.status); }
    if (method === "POST" && action === "choose-driver") { const r=await upstream(`/api/shipments/${id}/choose-driver`,"POST",body,auth); return json({success:r.status<400,...r.data},r.status); }
  }
  const offerMatch = p.match(/^\/offers\/(\d+)$/);
  if (offerMatch && method === "PATCH") { const offerId=offerMatch[1]; const own=await upstream("/api/shipments?mine=1","GET",undefined,auth); for(const s of own.data.shipments||[]){const os=await upstream(`/api/offers?shipment_id=${s.id}`,"GET",undefined,auth); const offer=(os.data.offers||[]).find((o:AnyRecord)=>String(o.id)===offerId); if(offer){const r=await upstream(`/api/shipments/${s.id}/choose-driver`,`POST`,{offer_id:offerId},auth);return json({success:r.status<400,...r.data},r.status);}} return json({success:false,error:"Отклик не найден"},404); }
  if (p === "/history" && method === "GET") { const r=await upstream("/api/history","GET",undefined,auth);return json({success:r.status<400,shipments:r.data.shipments||r.data.history||[],...r.data},r.status); }
  return json({ success:false, error:"API endpoint не поддерживается адаптером", path:p, method },404);
}
export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) { return handle(req,ctx); }
export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) { return handle(req,ctx); }
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) { return handle(req,ctx); }
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) { return handle(req,ctx); }
