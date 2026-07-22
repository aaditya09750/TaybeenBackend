# System Architecture

This document provides a detailed overview of the system architecture, routing pipelines, data flow sequences, database collection structures, and architectural boundaries for the Taybeen Backend API.

- **Lead Developer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront**: <https://taybeen.com/>
- **Production Admin Portal**: <https://admin.taybeen.com/>

---

## 1. System Context Diagram

The NestJS backend (`https://api.taybeen.com/api/v1`) acts as the central orchestrator of business logic, database operations, and external services for the Taybeen ecosystem:

```mermaid
flowchart TD
    Storefront([Storefront Client<br/>taybeen.com]) -->|Customer public APIs| API[NestJS Backend API<br/>api.taybeen.com/api/v1]
    AdminPortal([Admin Panel UI<br/>admin.taybeen.com]) -->|Admin restricted JWT APIs| API
    API --> MongoDB[(MongoDB Databases)]
    API --> Cloudinary[Cloudinary Media Hosting]
    API --> SMTP[SMTP Email Server]
    API --> Razorpay[Razorpay Payment Gateway]
```

### Component Responsibilities:
- **NestJS API (`taybeen-backend-module1`)**: Directs client requests, performs data validations, handles state updates, generates invoices, and coordinates external payment processing.
- **MongoDB**: Primary persistence layer holding users, categories, products, coupons, orders, and review logs.
- **Cloudinary**: Performs image processing, resizing, format conversion (AVIF), and optimized asset hosting.
- **SMTP Server**: Dispatches order confirmations and PDF invoices to users via transactional templates.
- **Razorpay**: Validates checkout payments and updates payment statuses asynchronously via secure webhook handshakes.

---

## 2. Request & Execution Pipeline

All incoming HTTP requests pass through a strictly defined execution pipeline before hitting the database or returning a payload response:

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant MW as Global Middleware (Helmet/CORS/Compression)
    participant Guard as Guards (Throttler / JWT / Roles / Audience)
    participant Pipe as Validation Pipes (DTO validation)
    participant Ctrl as Route Controller
    participant Service as Business Service
    participant DB as MongoDB (Mongoose)

    Client->>MW: HTTP Request (e.g., POST /api/v1/orders)
    MW->>Guard: Pass CORS & security headers checks
    Guard->>Pipe: Validate JWT authorization & user roles
    Pipe->>Ctrl: Check request DTO parameters validation
    Ctrl->>Service: Dispatch verified payload parameters
    Service->>DB: Query collections using schema model definitions
    DB-->>Service: Return documents
    Service-->>Ctrl: Return processed objects
    Ctrl-->>Client: Respond with JSON Payload + HTTP Status
```

### Request Pipeline Stages:
1. **Global Middleware**: 
   - `helmet` sets HTTP security headers to prevent vulnerabilities like Clickjacking and XSS.
   - `CORS` validates origins to restrict browser requests to trusted domains.
   - `compression` optimizes large response payloads.
2. **Guards execution**:
   - `ThrottlerGuard` evaluates rate-limiting counters.
   - `JwtAuthGuard` extracts, parses, and validates the bearer token, injecting user payloads.
   - `AudienceGuard` prevents storefront customers from executing administration tasks.
   - `RolesGuard` evaluates permission levels (e.g., `SuperAdmin`, `Admin`).
3. **Validation Pipes**:
   - The global `ValidationPipe` parses client inputs against TypeScript DTOs. If validators fail, execution stops and returns a `400 Bad Request` array.
4. **Controllers & Services**:
   - The matched route Controller maps parameters, while the corresponding Service handles transactions and coordinates queries.
5. **Exception Filters**:
   - Any unhandled exceptions are caught by the [GlobalExceptionFilter](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/common/filters/global-exception.filter.ts) and formatted as standard JSON responses.

---

## 3. Database Entity Relationship Diagram

The MongoDB collections map checkout actions, affiliate tracking, category configurations, and user reviews:

```mermaid
erDiagram
    USER ||--o{ REFRESH_TOKEN : owns
    USER ||--o{ ORDER : places
    USER ||--o{ REVIEW : writes
    USER ||--o{ NOTIFICATION : receives
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ ORDER_ITEM : matches
    ORDER ||--|{ ORDER_ITEM : comprises
    COUPON ||--o{ ORDER : discounts
    AFFILIATE ||--o{ COUPON : claims
    AFFILIATE ||--o{ ORDER : commissions
```

### Primary Collections & Schema Designs:
- **`users`**: Contains customer credentials, billing/shipping configurations, roles, and status fields.
- **`admins`**: Holds administration accounts, encrypted passwords, roles (`SuperAdmin`, `Admin`), and logs.
- **`products` / `categories`**: Dynamic product catalog containing names, inventory counts, pricing, soft-deletion timestamps, and category relations.
- **`orders` / `coupons`**: Captures checkout snapshots, subtotals, applied discount codes, tax computations, and shipping state coordinates.
- **`affiliates`**: Tracks user partner credentials, linked commission codes, sales, and payouts.
- **`reviews`**: Contains user-submitted ratings, messages, image URLs, and moderation statuses.
- **`notifications`**: System alerts for admin users (e.g., new affiliate applications, pending review moderations).

---

## 4. Architectural Boundaries

- **Config Integrity**: All configuration logic resides inside `/src/config/`. Environmental values are validated during bootstrapping using Joi schemas in [env.validation.ts](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/config/env.validation.ts).
- **Error Boundaries**: Custom database exceptions, authentication failures, and internal anomalies are caught by the global exceptions class layer, preventing raw stack traces from leaking to clients.
- **Global Validation Constraints**: Incoming requests must map to validation DTOs. Plain request parameters are not evaluated directly in route handlers.
