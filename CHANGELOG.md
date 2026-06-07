<!-- markdownlint-disable MD013 MD033 -->

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- Expanded the [API Reference](docs/API.md) to exhaustively cover Reviews, Affiliates, Customizations, Notifications, Invoices, Media, Health, Dashboard modules, and missing Auth endpoints.
- Re-structured the [Architecture Guide](ARCHITECTURE.md) with comprehensive pipelines descriptions, sequence workflows, exception hooks, and Mongoose database model relationships.
- Updated the [Developer setup guide](docs/SETUP.md) and environment variables configurations database seeding options.
- Refined workspace guidelines in [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) onboarding.
- Moved implemented JWT validation pipelines and signature verification requirements to active baselines in [SECURITY.md](SECURITY.md).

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

