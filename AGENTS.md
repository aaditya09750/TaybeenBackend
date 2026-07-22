# Developer & Agent Onboarding Guide

This document serves as an onboarding guide for human developers and AI coding agents to navigate, build, and extend the Taybeen Backend API codebase.

- **Lead Developer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront**: <https://taybeen.com/>
- **Production Admin Portal**: <https://admin.taybeen.com/>

---

## 1. Project Map & Directory Index

The repository is structured as a modular NestJS application with domain isolation:

```text
taybeen-backend-module1/
├── .github/
│   └── workflows/
│       ├── ci.yml            # CI Pipeline configuration (lint check, formatting verification)
│       └── deploy.yml        # CD VPS deployment action script
├── dev-tools/
│   └── mail-previews/        # Locally rendered HTML preview logs for outbound transactional mail
├── docs/
│   ├── SETUP.md              # Installation instructions, database setup, and seeding guide
│   ├── API.md                # Comprehensive routing catalog and controller definitions
│   └── ADRs/
│       └── 0001-nestjs-modular-architecture.md # NestJS modular design choice ADR
├── public/                   # Static invoice assets and PDF media templates
├── scripts/                  # Integration testing scripts and database checker tools
└── src/
    ├── app.controller.ts     # Main root gateway controller
    ├── app.module.ts         # Root module configuration wiring all feature modules
    ├── app.service.ts        # Main root telemetry service
    ├── main.ts               # Server bootstrap entry point (CORS, Swagger, Helmet, global validation)
    ├── common/               # Shared filters, guards, interceptors, and exception classes
    ├── config/               # Joi env validation schemas and loaded config providers
    ├── database/             # MongoDB connection logic and database schema helpers
    ├── modules/              # Isolates feature business domains (auth, orders, products, etc.)
    ├── shared/               # Cross-module Mongoose schemas and global utilities
    └── types/                # Project-wide TypeScript interface definitions
```

---

## 2. Core Build & Development Commands

Execute these scripts from the repository root directory `taybeen-backend-module1/`:

- **Install Dependencies**: Installs workspace node packages:
  ```bash
  pnpm install
  ```
- **Start Dev Server**: Runs local hot-reload dev environment:
  ```bash
  pnpm start:dev
  ```
- **Build Production Bundle**: Compiles TypeScript codebase to the `dist/` directory:
  ```bash
  pnpm build
  ```
- **Type Checking**: Runs TypeScript compile check:
  ```bash
  pnpm typecheck
  ```
- **Linter Audit**: Checks syntax styling using ESLint:
  ```bash
  pnpm lint
  ```
- **Prettier Audit**: Verifies file formatting matching rules:
  ```bash
  pnpm format:check
  ```
- **Format Code**: Applies formatting automatically to source files:
  ```bash
  pnpm format
  ```
- **Database Seeding**: Populates MongoDB with default mock datasets:
  ```bash
  pnpm seed
  ```
- **Unified Pipeline Check**: Sequentially executes linter, Prettier checks, type validation, and tests:
  ```bash
  pnpm check
  ```

---

## 3. High-Priority Code Hotspots

When reading or modifying logic, reference these key files:

### A. Authentication Guards & Security Pipelines
- **JWT Authorization Guard**: Parses bearer tokens and coordinates optional/public routes.
  - Path: [jwt-auth.guard.ts](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/common/guards/jwt-auth.guard.ts)
- **Role Permissions Guard**: Checks user credentials against role rules (e.g., `SuperAdmin`, `Admin`).
  - Path: [roles.guard.ts](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/common/guards/roles.guard.ts)
- **Audience Guard**: Restricts access between storefront customers and administrative panel clients.
  - Path: [audience.guard.ts](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/common/guards/audience.guard.ts)

### B. Checkout Computations & Order Placement
- **Orders Service**: Performs tax breakdown calculations, coupon validations, inventory stock adjustments, and triggers email notifications on checkout.
  - Path: [orders.service.ts](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/modules/orders/orders.service.ts)

### C. PDF Invoice Creation
- **Invoices Service**: Generates PDF invoice templates with order lists, taxes, and shipping metrics using `pdfkit`.
  - Path: [invoices.service.ts](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/modules/invoices/invoices.service.ts)

### D. Cloudinary Asset Upload
- **Media Service**: Uploads files to Cloudinary cloud namespace, converting images to AVIF format.
  - Path: [media.service.ts](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/modules/media/media.service.ts)

### E. Database Seed Configurations
- **Database Seeder**: Initializes categories, administrative users, coupons, and customizing entries.
  - Path: [run-seed.ts](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/database/seeders/run-seed.ts)

---

## 4. Key Coding Conventions & Guidelines

1. **Domain Isolation**: Every new endpoint or feature area must reside inside `/src/modules/` as an isolated module containing dedicated `*.module.ts`, `*.controller.ts`, and `*.service.ts` files.
2. **Absolute Import Mappings**: Avoid relative path traversal (`../../..`). Use the aliased `@/` prefix to reference folders from `src/` (e.g., `import { Order } from "@/database/schemas/order.schema"`).
3. **Data Transfer Objects (DTOs)**: Ensure all endpoints validate incoming payloads. Decorate DTO properties using `class-validator` rules. Do not process raw request parameters in services.
4. **Exception Handling**: Avoid raw try-catch leaks. Throw standard NestJS HTTP exceptions (e.g., `NotFoundException`, `BadRequestException`) so the global exception filter can format standard client responses.

