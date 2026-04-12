# FreshLink — Backend

Spring Boot API for FreshLink: modular packages, JWT-based auth, JPA persistence, and OpenAPI documentation.

## Requirements

- **JDK** 17 or newer (21 is commonly used with Spring Boot 4)
- **Maven** — use the project wrapper: `./mvnw`
- **MySQL** — `mysql-connector-j` is on the classpath; configure `spring.datasource.*` in `application.properties` or via environment variables for local and deployed environments

Tests use **H2** in-memory (`src/test/resources/application.properties`) and do not require MySQL.

## Run

**Without MySQL (recommended for first run)** — uses profile `dev` and in-memory H2 (`application-dev.properties`):

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

**With MySQL** — ensure `spring.datasource.url`, `username`, and `password` in `application.properties` match a real MySQL user and database, then:

```bash
./mvnw spring-boot:run
```

If you see `Access denied for user 'root'@'localhost' (using password: YES)`, MySQL rejected the username/password. Common causes:

- **Wrong password** — ensure it matches the user in MySQL (e.g. `ALTER USER 'root'@'localhost' IDENTIFIED BY '...';`).
- **`#` in the password** — in `application.properties`, `#` starts a comment, so a password like `#MyPass` is parsed incorrectly. Use a Unicode escape for `#` (e.g. `\u0023` instead of `#` in the file) or set **`SPRING_DATASOURCE_PASSWORD`** and remove the password from the file.
- **Database missing** — create it: `CREATE DATABASE freshlink;`
- **`dev` profile** — `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` uses H2 without MySQL if you only need the API running locally.

Optional: `export SERVER_PORT=8080` or set `server.port` in configuration.

## Configuration

Main settings live in `src/main/resources/application.properties`.

| Area | Notes |
|------|--------|
| **Application** | `spring.application.name` |
| **JWT** | `app.jwt.secret`, `app.jwt.access-expiration-ms`, `app.jwt.refresh-expiration-ms` — use a strong secret in production |
| **Auth OTP** | `app.auth.otp-expiration-minutes` for registration and password-reset flows |
| **Mail** | `app.mail.enabled`, `spring.mail.*` — when disabled or misconfigured, OTP behavior may fall back to logging (see `MailService` usage) |
| **Admin seed** | `app.seeder.admin.*` — creates a default admin when no conflicting user exists; **override in production** |

Add **MySQL** (or your chosen DB) properties, for example:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/freshlink?useSSL=false&serverTimezone=UTC
spring.datasource.username=your_user
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=validate
```

Adjust `ddl-auto` for your environment (`none`, `validate`, `update`, etc.).

## API surface

- Base path for auth: **`/api/v1/auth`**
  - Public: register, verify registration, login, forgot/reset password
  - Authenticated (Bearer JWT): change password, current user profile (`me`)

Responses use a common envelope (`ApiResponse`); errors are handled globally (`GlobalExceptionHandler`).

## OpenAPI / Swagger

- **Swagger UI:** `http://localhost:<port>/swagger-ui.html` → redirects to `/swagger-ui/index.html`
- **OpenAPI JSON:** `http://localhost:<port>/v3/api-docs`

Security scheme: HTTP Bearer (JWT), as defined in `OpenApiConfig`.

Each operation lists shared **error responses** (400, 401, 403, 404, 405, 415, 422, 500) with body schema **`ApiEnvelope`**: `{ "success": false, "data": null, "message": "..." }` (same shape as success responses, with `success: true` and optional `data` when the call succeeds).

| Code | Typical cause |
|------|----------------|
| 400 | Malformed JSON, missing query parameter, wrong parameter type |
| 401 | Missing/invalid JWT, invalid login, or `BadCredentialsException` |
| 403 | Authenticated but not allowed (`AccessDeniedHandler`) |
| 404 | No Spring MVC handler for the path (`NoHandlerFoundException`) — unknown routes may return **401** first if the path requires authentication |
| 405 | HTTP method not allowed |
| 415 | Unsupported `Content-Type` |
| 422 | Bean validation failed (`@Valid` / `@Validated`) |
| 500 | Unhandled server error (generic message; details logged) |

To disable docs in production:

```properties
springdoc.api-docs.enabled=false
springdoc.swagger-ui.enabled=false
```

## Project layout (Java)

```
com.freshlink
├── FreshlinkApplication.java
├── common/          # shared API responses, exceptions, utilities
├── config/          # OpenAPI, JWT properties, password encoder, etc.
├── security/        # SecurityFilterChain, JWT filter, JwtService, user details
└── modules/         # feature modules (vertical slices)
    └── auth/        # controller, service, repository, entity, dto, …
```

Additional domain modules (e.g. product, order) follow the same pattern: `controller`, `service`, `repository`, `entity`, `dto`, `mapper` as needed.

## Tests

```bash
./mvnw test
```

Includes unit tests (e.g. `AuthServiceTest`, `AuthControllerTest`) and integration smoke tests (e.g. `OpenApiIntegrationTest` for `/v3/api-docs` and Swagger UI). Full context tests use H2.

## Build artifact

```bash
./mvnw -q package
```

Produces `target/backend-0.0.1-SNAPSHOT.jar` (version from `pom.xml`).
