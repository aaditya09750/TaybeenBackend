# Route & API Reference

This document maps all NestJS HTTP controllers, routing endpoints, authentication boundaries, and request/response specifications for the Taybeen Backend API.

- **Lead Developer**: Aaditya Gunjal ([aadigunjal0975@gmail.com](mailto:aadigunjal0975@gmail.com))
- **Production API Base Endpoint**: <https://api.taybeen.com/api/v1>
- **Production Storefront**: <https://taybeen.com/>
- **Production Admin Portal**: <https://admin.taybeen.com/>

---

## 1. Global API Architecture & Conventions

- **Version Prefix**: All routes are prefixed with `/api/v1`.
- **Response Format**: Endpoints return standard structured JSON documents.
- **Error Format**: API errors utilize standard NestJS HTTP exceptions, catching database and validation anomalies through the global exception filter:
  ```json
  {
    "statusCode": 400,
    "message": [
      "email must be an email",
      "password must be longer than or equal to 8 characters"
    ],
    "error": "Bad Request"
  }
  ```
- **Validation**: Incoming request bodies (`POST`/`PUT`/`PATCH`) are strictly parsed and validated using DTO schemas configured with `class-validator` annotations.

---

## 2. API Endpoint Directory

### A. Authentication Module (`/api/v1/auth`)
Handles admin, customer registrations, passwords resets, and Google OAuth sessions.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/admin/signin` | Public | Admin login. Returns access and refresh JWT pair. |
| `POST` | `/auth/customer/signin` | Public | Customer login. Returns access and refresh JWT pair. |
| `POST` | `/auth/customer/signup` | Public | Register a new storefront customer profile. |
| `POST` | `/auth/customer/forgot-password` | Public | Submits email to receive password reset instructions. |
| `POST` | `/auth/customer/reset-password` | Public | Resets password using the token received via email. |
| `POST` | `/auth/refresh` | Public | Rotates expired access token using a valid refresh token. |
| `POST` | `/auth/logout` | Bearer JWT (Any) | Invalidates active user session and refresh token. |
| `GET` | `/auth/google` | Public | Triggers Google OAuth login redirect flow. |
| `GET` | `/auth/google/callback` | Public | Handles callback from Google, logging in user and redirecting to the storefront callback landing route. |

---

### B. Customers Module (`/api/v1/customers`)
Manages storefront user accounts, newsletters subscriptions, and administrative analytics listings.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/customers/newsletter/subscribe` | Public | Subscribes an email to the marketing newsletter list. |
| `GET` | `/customers` | Admin JWT | Retrieves a paginated list of customers and key metrics. |
| `GET` | `/customers/me` | Customer JWT | Retrieves the authenticated customer's own profile. |
| `GET` | `/customers/:id` | Admin JWT | Retrieves detailed metadata of a specific customer by ID. |
| `PUT` | `/customers/profile` | Customer JWT | Updates the customer's contact details (name, phone). |
| `PUT` | `/customers/billing` | Customer JWT | Configures/updates billing and shipping address fields. |
| `DELETE`| `/customers/:id` | Admin JWT | Deactivates (soft-deletes) a customer account. |
| `PATCH` | `/customers/:id/enable` | Admin JWT | Re-activates a previously deactivated customer account. |

---

### C. Admins Module (`/api/v1/admins`)
Manages administrative users and backend dashboard portal permissions.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/admins` | SuperAdmin JWT | Lists all active administrative accounts. |
| `GET` | `/admins/me` | Admin/SuperAdmin | Retrieves profile metadata of the current administrator. |
| `PATCH`| `/admins/profile` | Admin/SuperAdmin | Updates the administrator's profile information. |

---

### D. Products & Categories Module (`/api/v1/products`, `/api/v1/categories`)
Exposes product inventories and category trees for the storefront and admin panel.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Public / Optional Admin | Catalog listing. If admin JWT is present, lists full stock including draft items. |
| `GET` | `/products/:id` | Public / Optional Admin | Retrieves product details. Admin token exposes internal draft state metrics. |
| `POST` | `/products` | Admin JWT | Creates a new product catalog item with pricing and specs. |
| `PUT` | `/products/:id` | Admin JWT | Updates product pricing, details, images, and category fields. |
| `DELETE`| `/products/:id` | Admin JWT | Soft-deletes a product from active databases. |
| `PATCH` | `/products/:id/stock` | Admin JWT | Updates stock quantities and sets active/out-of-stock statuses. |
| `GET` | `/categories` | Public | Lists all active categories for storefront menus. |
| `GET` | `/categories/manage` | Admin JWT | Lists all category definitions, including inactive/draft entries. |
| `POST` | `/categories` | Admin JWT | Creates a new product category. |
| `PUT` | `/categories/:id` | Admin JWT | Updates category metadata (name, slug, description, active status). |
| `DELETE`| `/categories/:id` | Admin JWT | Hard-deletes category. Re-associates affected products to the "Others" category. |

---

### E. Orders & Coupons Module (`/api/v1/orders`, `/api/v1/coupons`)
Handles shopping cart checkout pricing logic, order calculations, status changes, and promotions code validations.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders` | Customer JWT | Submits a new order, calculates pricing breakdown, validates stock, and applies active coupons. |
| `GET` | `/orders` | Customer / Admin | Lists orders. Customers get their own history; Admins retrieve all order collections with paginated analytics. |
| `GET` | `/orders/export` | Admin JWT | Exports filtered order lists to CSV file layout. |
| `GET` | `/orders/:id` | Customer / Admin | Retrieves detailed order tracking metadata, shipping metrics, and payment states. |
| `PATCH`| `/orders/:id/status` | Admin JWT | Updates shipment execution status (e.g., Pending -> Shipped -> Delivered). |
| `POST` | `/coupons/validate` | Public | Validates a promo code during storefront checkout. |
| `GET` | `/coupons` | Admin JWT | Lists all custom discount coupons in the system. |
| `POST` | `/coupons` | Admin JWT | Creates a new coupon (percentage/fixed value, expiry limits). |
| `DELETE`| `/coupons/:id` | Admin JWT | Expires and removes a coupon. |

---

### F. Razorpay Payments Module (`/api/v1/payments`)
Controls checkout transaction gateways and captures webhooks callback payloads.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/payments/orders` | Public | Initiates a Razorpay payment order for an unpaid Taybeen order. |
| `POST` | `/payments/verify` | Public | Verifies the HMAC SHA256 payment signature from a checkout page. |
| `POST` | `/payments/webhook` | Public | Receives automated payment status changes from Razorpay webhooks. |

---

### G. Reviews Module (`/api/v1/reviews`)
Manages product reviews, ratings, and image uploads.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/reviews` | Public / Optional Admin | Lists reviews. Exposes only approved reviews for public, or full queue for admins. |
| `POST` | `/reviews` | Public | Submits a new review for a product (defaults to pending state). |
| `POST` | `/reviews/upload` | Customer JWT | Uploads an image for a review. Accepts standard image types (max 5MB). |
| `PATCH`| `/reviews/:id/status` | Admin JWT | Moderates a review (approves or rejects). Updates associated product ratings. |
| `DELETE`| `/reviews/:id` | Admin JWT | Deletes a review record. |

---

### H. Affiliates Module (`/api/v1/affiliates`)
Manages partner signups, commission tracking, and custom discount coupons.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/affiliates/apply` | Public / Optional Cust | Submits an application for the affiliate program. |
| `GET` | `/affiliates/my-dashboard`| Customer JWT | Retrieves affiliate sales, commission summaries, and refer codes. |
| `GET` | `/affiliates` | Admin JWT | Lists all affiliate program applications and status entries. |
| `PATCH`| `/affiliates/:id/status`| Admin JWT | Updates affiliate status (Approve, Reject, Suspend). |
| `POST` | `/affiliates/:id/coupon`| Admin JWT | Links a custom affiliate coupon code to track sales commissions. |
| `DELETE`| `/affiliates/:id/coupon`| Admin JWT | Dissolves the linked affiliate tracking coupon. |
| `DELETE`| `/affiliates/:id` | Admin JWT | Deletes an affiliate application profile. |

---

### I. Customization Module (`/api/v1/customization`)
Configures dynamic layout sections (Hero slides, promo banners, delivery notes, brand stories) on the storefront.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/customization` | Public | Retrieves storefront customization layouts. |
| `PUT` | `/customization/:section`| Admin JWT | Updates dynamic properties for a layout section. |

---

### J. Invoices Module (`/api/v1/invoices`)
Manages PDF generation and distribution for order purchases.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/invoices/download/:orderId`| Customer / Admin | Compiles and downloads a PDF invoice. |

---

### K. Media Module (`/api/v1/media`)
Handles secure server-side image processing and asset uploads.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/media/upload` | Admin JWT | Uploads and optimizes a media file, converting to AVIF format (max 5MB). |

---

### L. Notifications Module (`/api/v1/notifications`)
Coordinates system notifications and admin panel event dispatching.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/notifications` | Admin JWT | Lists active admin dashboard notifications. |
| `PATCH`| `/notifications/:id/read` | Admin JWT | Marks a specific notification as read. |
| `DELETE`| `/notifications` | Admin JWT | Clears all notification logs. |

---

### M. Health Module (`/api/v1/health`)
Provides infrastructure monitoring telemetry.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Returns system status (Database connection state, uptime, memory, environment). |

---

### N. Dashboard Module (`/api/v1/dashboard`)
Provides business metrics and sales analytics.

| Method | Endpoint | Auth Level | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/analytics` | Admin JWT | Returns consolidated store metrics (revenue, order counts, product counts, and charts). |

---

## 3. Swagger Specifications

For complete request schemas, parameters, and interactive testing capabilities:
1. Start the dev server locally: `pnpm start:dev`
2. Open your browser and navigate to: `http://localhost:5000/docs` (or `https://api.taybeen.com/docs` in production).

