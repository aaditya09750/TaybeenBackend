# ADR 0001: NestJS Modular Backend Architecture

- **Author / Lead Developer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront**: <https://taybeen.com/>
- **Production Admin Portal**: <https://admin.taybeen.com/>

## Status
Approved

---

## Context
The Taybeen E-Commerce Platform requires a scalable, clean, and maintainable backend API that isolates multiple business domains: authentication, customer administration, product catalog management, order processing, and payment system integrations. Both frontend consumers (`admin-taybeen` and `taybeen-frontend`) rely on consistent, predictable JSON data contracts.

---

## Decision
We utilize a modular architecture built on **NestJS** and **TypeScript**, integrating **MongoDB/Mongoose** as the persistence layer. 

Each discrete business domain is encapsulated in its own directory structure under `/src/modules/` (e.g., `auth/`, `products/`, `orders/`). Each module folder encapsulates:
- **Module Definiton**: Standard NestJS `@Module` wiring class linking local components.
- **Controllers**: Routing nodes handling incoming requests and HTTP mappings.
- **Services**: Engine files encapsulating core business logic and workflows.
- **Schemas**: Mongoose collections modeling database properties.
- **DTOs**: Data Transfer Objects defining strict validation patterns using `class-validator`.

---

## Consequences
- **High Encapsulation**: Domain features remain isolated. For example, modifying order flow schemas has zero code sprawl impact on reviews or affiliates module files.
- **Scale and Testability**: Modules, services, and schemas can be developed, tested, and upgraded independently.
- **Lightweight Overhead**: NestJS dependency injection resolves resources dynamically, maintaining quick server bootstrap and minimal resource usage.

