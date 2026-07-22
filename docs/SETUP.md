# Local Development Setup Guide

This guide provides instructions to bootstrap and configure the local development environment for the Taybeen Backend API.

- **Lead Developer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront Application**: <https://taybeen.com/>
- **Production Admin Management Portal**: <https://admin.taybeen.com/>

---

## 1. System Prerequisites

Ensure your workspace machine has the following tools installed:

- **Node.js**: Version `20.x` (LTS) or higher (refer to [.nvmrc](file:///c:/SharedData/Projects/Taybeen/taybeen-backend-module1/.nvmrc)).
- **pnpm**: Version `10.30.0` (pinned via the `packageManager` property in `package.json`).
- **MongoDB**: A running local MongoDB instance (port `27017`) or access to an Atlas cluster.
- **Git**: Version control CLI configured.

---

## 2. Environment Variables Configuration

1. Create a local `.env` configuration by copying the template file:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in the values below:

### Configuration References

| Environment Key | Expected Value / Type | Purpose |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port on which the NestJS API server listens. |
| `NODE_ENV` | `development` \| `production` | Set to `development` for local work. |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017` | MongoDB connection string. |
| `MONGODB_DB_NAME` | `taybeen` | Target database collection name. |
| `JWT_ACCESS_SECRET` | Cryptographically random string (min 32 chars) | Key used for signing access tokens. |
| `JWT_REFRESH_SECRET` | Cryptographically random string (min 32 chars) | Key used for signing refresh tokens. |
| `JWT_ACCESS_EXPIRATION` | e.g., `15m` | Lifetime duration of JWT access credentials. |
| `JWT_REFRESH_EXPIRATION`| e.g., `7d` | Lifetime duration of JWT refresh credentials. |
| `RAZORPAY_KEY_ID` | `rzp_test_...` | Razorpay public key ID for checkout testing. |
| `RAZORPAY_KEY_SECRET` | String | Razorpay private token key secret. |
| `RAZORPAY_WEBHOOK_SECRET`| String | Signature checking secret for checkout webhooks. |
| `CLOUDINARY_CLOUD_NAME` | String | Cloudinary media upload namespace. |
| `CLOUDINARY_API_KEY` | String | Cloudinary media upload API identifier key. |
| `CLOUDINARY_API_SECRET` | String | Cloudinary media private authentication token. |
| `SMTP_HOST` | e.g., `smtp.mailtrap.io` | Outgoing SMTP mail server domain host. |
| `SMTP_PORT` | e.g., `2525` \| `587` | Connection port for secure/insecure SMTP. |
| `SMTP_USER` | String | Email server username credential. |
| `SMTP_PASS` | String | Email server password credential. |
| `SMTP_FROM` | `noreply@taybeen.com` | Verified sender email for order invoices. |

---

## 3. Installation & Run Operations

Follow these commands in sequence to install packages and start the live reload server:

```bash
# 1. Install workspace dependencies
pnpm install

# 2. Launch the dev hot-reload server
pnpm start:dev
```

Once successfully started, the local service endpoints will be exposed at:
- **API Base Path**: `http://localhost:5000/api/v1` (Production: `https://api.taybeen.com/api/v1`)
- **Health Gateway**: `http://localhost:5000/api/v1/health` (Production: `https://api.taybeen.com/api/v1/health`)
- **Interactive Swagger Docs**: `http://localhost:5000/docs` (Production: `https://api.taybeen.com/docs`)

---

## 4. Seeding Mock Data

To pre-populate your local database collections with default category structures, admin accounts, promotion coupons, and customize sections, execute the seeding task:

```bash
pnpm seed
```

This populates the database with:
- **Admin User**:
  - **Email**: `admin@taybeen.local`
  - **Password**: `admin123!`
  - **Role**: `Admin` (Audience: `Admin`)
- **Default Categories**: Premium Dates, Gift Boxes, Hampers.
- **Mock Coupon Codes**: `TAYBEEN10`, `WELCOME10` (10% discounts).
- **Default Storefront Customizations**: Hero layouts, story sections, and delivery policies.

---

## 5. System Troubleshooting & Test Scripts

The `scripts/` folder contains standalone diagnostic utilities to check integrations. Execute these from the repository root:

### A. MongoDB Connection Checker
Validates database connection parameters and lists currently registered users:
```bash
node scripts/check-db.js
```

### B. Password Hashing Verification
Tests that local encryption mechanisms match the seeded credentials:
```bash
node scripts/verify.js
```

### C. Cloudinary Upload Smoke Test
Verifies image optimization, resizing, and Cloudinary storage integrations:
```bash
pnpm ts-node scripts/test-upload.ts
```

### D. Outbound SMTP Mail Test
Dispatches an invoice layout mock email using configured SMTP hosts:
```bash
pnpm ts-node scripts/test-email.ts
```

