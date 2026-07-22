# Security Policy

This document outlines the security policies, baseline standards, and vulnerability reporting procedures for the Taybeen Backend API.

- **Lead Developer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront**: <https://taybeen.com/>
- **Production Admin Portal**: <https://admin.taybeen.com/>

---

## Supported Versions

We actively monitor and patch vulnerabilities in the following releases:

| Version | Supported | Notes |
| :--- | :--- | :--- |
| **0.1.x** | ✅ Yes | Current Active Release Branch |
| **< 0.1.0** | ❌ No | Legacy Scaffolding Releases |

---

## Security Baseline Standards

The Taybeen Backend incorporates a robust security posture across all operational domains:

### 1. Authentication & Session Security
- **JWT Authentication**: All protected routes require JSON Web Token (JWT) credentials verified through the [JwtAuthGuard](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/common/guards/jwt-auth.guard.ts).
- **Role-Based Access Control (RBAC)**: Fine-grained user role constraints are enforced via the [RolesGuard](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/common/guards/roles.guard.ts) (restricting routes to `SuperAdmin`, `Admin`, etc.).
- **Audience Isolation**: Storefront customers and administrative panel users are isolated using the [AudienceGuard](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/src/common/guards/audience.guard.ts).
- **Refresh Token Rotation (RTR)**: Refresh tokens are rotated dynamically upon access token renewal, protecting against token replay attacks. Hashed refresh tokens are stored securely in the database.
- **Password Hashing**: User and administrator passwords are encrypted using `bcryptjs` with salt configurations prior to storage.

### 2. Network & Application Security
- **HTTP Security Headers**: Integrated globally via `helmet` to mitigate cross-site scripting (XSS), clickjacking, and mime-sniffing.
- **Cross-Origin Resource Sharing (CORS)**: Access is locked down in production to verified administrative and storefront origins configured dynamically via env settings.
- **API Rate Limiting**: The system configures global rate limits utilizing `nestjs/throttler` (customizable via `THROTTLE_TTL` and `THROTTLE_LIMIT`).
- **Input Validation**: Enforces strict payload type checking using the global NestJS `ValidationPipe`, configured with `whitelist: true` and `forbidNonWhitelisted: true`.
- **Payload Limits**: Strict HTTP request body size boundaries are set via the `BODY_LIMIT` configuration (defaulting to `1mb`) to prevent Denial of Service (DoS) attempts.

### 3. Database & Third-Party Integration Security
- **Secure Transport (TLS)**: Production databases run on MongoDB Atlas with forced TLS encryption transit tunnels. IP allowlist rules are restricted to server instances.
- **Razorpay Signature Verification**: Webhook payloads are verified using Razorpay HMAC SHA256 signatures before executing order fulfillment updates.
- **Secure Media Storage**: Cloudinary uploads are validated by mime type restrictions (`jpg`, `jpeg`, `png`, `webp`, `avif`) and maximum size constraints (`5MB`).

---

## Reporting a Vulnerability

If you discover a security vulnerability, please do not disclose it publicly. Follow our responsible disclosure process:

1. **Submit Report**: Email a detailed description, reproduction steps, and potential impacts to Lead Developer Aaditya Gunjal at **aadigunjal0975@gmail.com** or **security@taybeen.com**.
2. **Acknowledgment**: Our team will acknowledge receipt of the report within **48 hours**.
3. **Remediation**: We aim to resolve and deploy patches for verified vulnerabilities within **7 days**.

