# Changelog

All notable changes to this project will be documented in this file.

- **Lead Developer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront**: <https://taybeen.com/>
- **Production Admin Portal**: <https://admin.taybeen.com/>

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.1.1] - 2026-07-22

### Changed

- **Documentation Synchronization**: Synchronized all repository documentation files with lead developer credit (Aaditya Gunjal, `aadigunjal0975@gmail.com`) and production endpoint URLs (`https://api.taybeen.com/api/v1`, `https://taybeen.com/`, `https://admin.taybeen.com/`).

---

## [0.1.0] - 2026-06-28

### Added
- Completed modular NestJS scaffold structure.
- Configured MongoDB / Mongoose connection pipelines with runtime environment variable checks.
- Auth modules (JWT signing, tokens rotation, Google OAuth integration, role permissions checking guards).
- Products and categories module with soft-delete patterns.
- Order creation flow at checkout including coupon discounts, stock reductions, and email invoice dispatches.
- Razorpay order creation, signature validation, and webhook capturing.
- Helper scripts for database checking, bcrypt validation, Cloudinary tests, and SMTP emails dispatch testing.

