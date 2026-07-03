export enum UserRole {
  SuperAdmin = "SuperAdmin",
  Admin = "Admin",
}

export enum CustomerRole {
  Customer = "Customer",
  Guest = "Guest",
}

export enum AuthAudience {
  Admin = "admin",
  Customer = "customer",
}

export enum OrderStatus {
  Pending = "Pending",
  Processing = "Processing",
  InTransit = "In Transit",
  Shipped = "Shipped",
  Completed = "Completed",
  Cancelled = "Cancelled",
}

export enum ReviewStatus {
  Approved = "Approved",
  Pending = "Pending",
  Rejected = "Rejected",
}

export enum ReviewRating {
  One = 1,
  Two = 2,
  Three = 3,
  Four = 4,
  Five = 5,
}

export enum AffiliateStatus {
  Approved = "Approved",
  Pending = "Pending",
  Expired = "Expired",
  Rejected = "Rejected",
}

export enum CouponStatus {
  Active = "Active",
  Expired = "Expired",
  None = "None",
}

export enum PaymentStatus {
  Pending = "Pending",
  Authorized = "Authorized",
  Captured = "Captured",
  Failed = "Failed",
  Refunded = "Refunded",
}

export enum PaymentMethod {
  UPI = "UPI",
  CreditCard = "Credit Card",
  CashOnDelivery = "Cash on Delivery",
  Razorpay = "Razorpay",
  Netbanking = "Netbanking",
  Wallet = "Wallet",
}

export enum ProductStatus {
  InStock = "In Stock",
  LowStock = "Low Stock",
  OutOfStock = "Out of Stock",
}

export enum SortOrder {
  Asc = "asc",
  Desc = "desc",
}

export enum ApiScope {
  Public = "public",
  Customer = "customer",
  Admin = "admin",
}
