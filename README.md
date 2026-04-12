# FreshLink

FreshLink is a full-stack application for fresh produce and supply operations: a customer storefront (browse, cart, checkout, order tracking) and an admin console (dashboard, orders, products, inventory, suppliers, delivery, analytics). The codebase is organized as a **modular monolith** on the server and a **React SPA** in the browser.

## Repository layout

| Path | Description |
|------|-------------|
| [`backend/`](backend/) | Spring Boot API: authentication, JWT security, JPA persistence, OpenAPI/Swagger |
| [`frontend-web/`](frontend-web/) | Vite + React + TypeScript + Tailwind customer and admin UIs |

## Tech stack (summary)

- **Backend:** Java 17+, Spring Boot 4, Spring Security (JWT), Spring Data JPA, MySQL (runtime), SpringDoc OpenAPI (Swagger UI)
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router, Zustand, Axios, Recharts

## Prerequisites

- **Backend:** JDK 17 or 21, Maven (wrapper included), MySQL 8 (or compatible) for local development once datasource properties are set
- **Frontend:** Node.js 20+ recommended, npm (or pnpm/yarn)

## Quick start

1. **Database** — Configure MySQL and set `spring.datasource.*` (and related JPA settings) for the backend. See [`backend/README.md`](backend/README.md).

2. **Backend** — The Maven wrapper is under **`backend/`** (there is no `./mvnw` at the repo root). From `backend/`:

   ```bash
   # Quick start without MySQL (in-memory H2)
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
   ```

   To use **MySQL**, configure `spring.datasource.*` in `application.properties` (or env vars) and run:

   ```bash
   ./mvnw spring-boot:run
   ```

   Default HTTP port is **8080** unless overridden with `server.port`.

3. **Frontend** — From `frontend-web/`:

   ```bash
   npm install
   npm run dev
   ```

   Point the UI at the API with `VITE_API_BASE_URL` in a `.env` file when you integrate real endpoints (see [`frontend-web/README.md`](frontend-web/README.md)).

4. **API documentation** — With the backend running, open Swagger UI at `http://localhost:8080/swagger-ui.html` (redirects to `/swagger-ui/index.html`). OpenAPI JSON: `http://localhost:8080/v3/api-docs`.

## Configuration and security

- Do **not** commit production secrets. Use environment variables or a secrets manager for JWT signing keys, database passwords, and SMTP credentials.
- Override seed admin and JWT settings via environment-specific configuration in production.

## Documentation

- [Backend overview and run/test instructions](backend/README.md)
- [Frontend overview and scripts](frontend-web/README.md)

## License

Proprietary / unspecified — add your license here when applicable.
# freshlink
