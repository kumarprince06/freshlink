# FreshLink — Frontend (Web)

Single-page application for FreshLink: **customer** storefront and **admin** console, built with Vite and React.

## Stack

- **React 19** + **TypeScript**
- **Vite 8** — dev server and production build
- **Tailwind CSS 4** — via `@tailwindcss/vite`
- **React Router 7** — customer routes under `/`, admin under `/admin/...`
- **Zustand** — client state (cart, user role hint, admin mocks)
- **Axios** — HTTP client (`src/api/client.ts`)
- **Recharts** — charts on admin analytics
- **lucide-react** — icons

## Scripts

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm run dev` | Start Vite dev server (hot reload) |
| `npm run build` | Typecheck (`tsc -b`) and production build |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |

## Environment

Create a `.env` or `.env.local` in this folder when pointing at a real backend:

```env
# Base URL for the Spring Boot API (no trailing slash)
VITE_API_BASE_URL=http://localhost:8080
```

If unset, `apiClient` uses an empty base URL (relative requests), which suits static mocks or a same-origin proxy.

## App structure

| Area | Role |
|------|------|
| `src/App.tsx` | Route table: customer layout vs admin layout |
| `src/constants/` | Routes, demo data, pricing helpers |
| `src/layouts/` | `CustomerLayout`, `AdminLayout` |
| `src/pages/customer/` | Home, cart, checkout, order tracking |
| `src/pages/admin/` | Dashboard, orders, products, inventory, delivery, suppliers, analytics |
| `src/components/` | Shared UI (navbar, sidebar, cards, badges) |
| `src/stores/` | Zustand stores (cart, user, admin mocks) |
| `src/api/` | `client.ts` (axios), `mock.ts` helpers |
| `src/theme/` | Colors and typography tokens |

Unknown URLs redirect to the customer home (`/`).

## Backend integration

The UI is prepared for API integration via `VITE_API_BASE_URL` and `apiClient`. Many screens still use **local/mock flows**; wire endpoints gradually to match [`/api/v1/...`](../backend/README.md) routes as they are implemented on the server.

## Prerequisites

- **Node.js** 20+ recommended
- **npm** (ships with Node)

## Related docs

- [Repository root README](../README.md) — full project overview
- [Backend README](../backend/README.md) — API, Swagger, auth, configuration
