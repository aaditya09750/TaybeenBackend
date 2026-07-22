<!-- markdownlint-disable MD013 MD033 -->

# Taybeen Backend API

Shared NestJS backend for the Taybeen e-commerce ecosystem — powers both the **admin panel** (`admin-taybeen`) and the **storefront** (`taybeen-frontend`).

[![NestJS](https://img.shields.io/badge/NestJS-11.x-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#tech-stack)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](#tech-stack)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](#quick-start)
[![pnpm](https://img.shields.io/badge/pnpm-Package_Manager-F69220?style=for-the-badge&logo=pnpm&logoColor=white)](#tech-stack)

---

## Overview

Taybeen Backend is the central NestJS API service powering the Taybeen Premium Dates & Gifts Platform. It integrates MongoDB/Mongoose for data storage, JWT/Passport for administrative and customer authentication, and third-party APIs (Razorpay checkout, Cloudinary media, and SMTP transactional mail services).

- **Lead Developer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront**: <https://taybeen.com/>
- **Production Admin Portal**: <https://admin.taybeen.com/>

For repository architecture, onboarding, and contribution guidelines, see the repository documentation:
- **[System Architecture](ARCHITECTURE.md)**: Conceptual data models, request lifecycles, and system context diagrams.
- **[Developer Onboarding Guide (AGENTS.md)](AGENTS.md)**: Navigation hotspots, build commands, and conventions.
- **[Local Setup Guide](docs/SETUP.md)**: Setting up local databases, environmental configurations, and seeding.
- **[Route & API Reference](docs/API.md)**: Core controller routes, request schemas, and Swagger documentation paths.
- **[Contributing Guidelines](CONTRIBUTING.md)**: Coding standards, branch naming, and Conventional Commit policies.
- **[Code of Conduct](CODE_OF_CONDUCT.md)**: Pledge and contributor covenant policies.
- **[Security Policy](SECURITY.md)**: Security boundaries, baseline checklists, and vulnerability reporting.
- **[Changelog](CHANGELOG.md)**: Release histories and updates.
- **[MIT License](LICENSE)**: Project licensing details.

---

## Tech Stack

| Layer | Tech | Purpose |
| :--- | :--- | :--- |
| **Runtime** | Node.js 20+ | Server runtime environment |
| **Framework** | NestJS 11 | Modular API architecture |
| **Database** | MongoDB + Mongoose | Primary document-based data store |
| **Auth** | JWT + Passport | Admin/customer auth session handling |
| **Payments** | Razorpay | Checkout gateway integration |
| **Storage** | Cloudinary | Asset optimization and cloud hosting |
| **Docs** | Swagger/OpenAPI | Interactive API specification playground |
| **Tooling** | pnpm, ESLint, Prettier | Consistent style guidelines and scripts |

---

## Architecture Flow

```mermaid
flowchart LR
    admin[admin-taybeen] -->|Admin JWT APIs| api[Taybeen Backend API]
    storefront[taybeen-frontend] -->|Customer/Public APIs| api
    api --> mongo[(MongoDB Atlas / Local)]
    api --> razorpay[Razorpay]
    api --> google[Google OAuth]
```

### API Scope Routing

| Scope | Base Path | Key Modules |
| :--- | :--- | :--- |
| **Public** | `/api/v1/*` | products, categories, customization, health, reviews |
| **Customer** | `/api/v1/*` | auth, users, orders, reviews, affiliates, invoices |
| **Admin** | `/api/v1/*` | admins, products, orders, coupons, affiliates, reviews, customization, notifications, dashboard, media |
| **Payments** | `/api/v1/payments/*` | Razorpay order creation, verification, webhook endpoints |

---

## Project Structure

```text
src/
├── config/           # Environment config + validation definitions
├── common/           # Guards, filters, pipes, interceptors, and enums
├── database/         # MongoDB module + Mongoose schemas + seeder files
├── modules/          # Feature modules (auth, products, orders, customization, etc.)
├── shared/           # Cross-module Mongoose models and utilities
├── types/            # Shared TypeScript interfaces
├── main.ts           # Bootstrap entry (CORS, Swagger, Helmet validation)
└── app.module.ts     # Root module configuration
```

---

## Quick Start

### Prerequisites
- Node.js `20.x` (LTS) or higher (refer to `.nvmrc`)
- pnpm `10.x`
- MongoDB (running local daemon or Atlas cluster)

### Setup Commands
```bash
# Clone and enter directory
cd taybeen-backend-module1

# Set up local environment configuration
cp .env.example .env

# Install packages
pnpm install

# Start development hot-reload server
pnpm start:dev
```

### Verification Endpoints

| Endpoint | Development Target URL | Production Target URL |
| :--- | :--- | :--- |
| **API Root** | `http://localhost:5000/api/v1` | `https://api.taybeen.com/api/v1` |
| **Health Check** | `http://localhost:5000/api/v1/health` | `https://api.taybeen.com/api/v1/health` |
| **Swagger Docs** | `http://localhost:5000/docs` | `https://api.taybeen.com/docs` |

---

## Scripts Directory

| Command | Description |
| :--- | :--- |
| `pnpm start:dev` | Development environment execution with live hot reloading. |
| `pnpm build` | Compiles codebase to javascript files inside `dist/`. |
| `pnpm start:prod` | Runs compiled production bundle from `dist/main.js`. |
| `pnpm lint` | Performs syntax styling and eslint check. |
| `pnpm format` | Executes Prettier formatter to align styles automatically. |
| `pnpm seed` | Seeds default administrative accounts, coupons, and categories. |
| `pnpm check` | Runs lint check, prettier check, typechecks, and tests together. |

---

## Implemented Feature Roadmap

### Phase 2 — Authentication
- Admin and storefront customer login credentials validation.
- Dynamic JWT generation and Refresh Token Rotation (RTR).
- Outbound transactional mail resets link integration.
- Google OAuth authentication callbacks handler.
- Run the default admin seeder credentials:
  ```bash
  pnpm seed
  # Admin: admin@taybeen.local / admin123!
  ```

### Phase 3 — Profile Administration
- Paginated customer metadata listing, key analytics, and account enabling/disabling hooks.
- Administrative profile update pipelines.
- Storefront client profiles customization interfaces.

### Phase 4 — Product Inventory
- Product catalog CRUD operations (with soft deletion).
- Categories hierarchies and product updates re-allocation utilities.
- Interactive stock thresholds adjustments.

### Phase 5 — Checkout & Promotions
- Checkout calculation pipeline (subtotal, shipping fees, GST calculations, stock reservations).
- Coupons validations (applied discount deductions, expiry limits checks).
- Outbound order invoice generating scripts (dispatched via PDF formats).

### Phase 5b — razorpay payments
- Razorpay order initialization, verify signatures scripts, and webhook listener handlers.

### Phase 6 — Partner & Customization Extensions
- Affiliate applications, partner referral sales commission calculations.
- Storefront banners customizations (Hero, Stories, Offers, Delivery sections).
- Moderated review ratings update pipeline.
- Administrative notifications drawer alerts.

---

## Developer & Maintainer

- **Developer**: Aaditya Gunjal
- **Email**: [aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com)
- **Live System Services**:
  - **Backend API Service**: <https://api.taybeen.com/api/v1>
  - **Storefront Application**: <https://taybeen.com/>
  - **Admin Management Portal**: <https://admin.taybeen.com/>

---

## License

MIT
