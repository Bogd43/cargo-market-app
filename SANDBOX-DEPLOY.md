# Cargo Market — sandbox backend integration

This revision keeps the supplied Next.js interface and routes its `/api/*` calls through a Next catch-all adapter to the Cloudflare **sandbox** Worker only:

`https://cargo-mini-app-api-sandbox.lolololovsjshhh.workers.dev`

It does not reference the production Worker or production D1 database.

## Included
- Sandbox registration gate (name, phone, customer/driver role; optional vehicle for drivers).
- Bearer token saved in browser localStorage and attached to API requests.
- API adapter for registration, current profile, role switching, shipments, offers, choose-driver, status actions, contacts and history.
- Build-time PostgreSQL-dependent API handlers removed from the app route tree; `/api/health` is served by the sandbox adapter.

## Known sandbox limitations
The Worker endpoints supplied for this integration do not expose a notifications API or general profile editing API. Notifications therefore render as an empty list, and profile POST only changes role. Reviews are wired to the Worker review endpoint but not separately fetched in the UI. Shipment statuses are mapped to the Worker start / driver-complete / confirm operations. Validate the exact payload/response contract against the live sandbox before using this as a public release.

## Deploy frontend
Run from this folder:

```bash
npm ci
npm run build
```

Deploy the frontend to your configured Cloudflare Pages project using its existing build settings. This package intentionally does not include Cloudflare credentials and does not deploy or alter any Worker/D1 resources.
