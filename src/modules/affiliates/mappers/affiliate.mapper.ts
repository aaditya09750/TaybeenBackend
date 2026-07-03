import { AffiliateDocument } from "../schemas";

export function mapAffiliate(affiliate: AffiliateDocument) {
  const name = affiliate.name.trim();
  const initial = name.charAt(0).toUpperCase() || "?";

  return {
    id: affiliate._id.toString(),
    name,
    initial,
    requestedDate: affiliate.requestedDate.toISOString(),
    joinedDate: affiliate.joinedDate?.toISOString(),
    email: affiliate.email,
    phone: affiliate.phone,
    couponCode: affiliate.couponCode || "Not generated",
    salesAmount: affiliate.salesAmount,
    ordersCount: affiliate.ordersCount,
    commissionRate: affiliate.commissionRate ?? 10,
    totalCommission: affiliate.totalCommission ?? 0,
    status: affiliate.status,
    city: affiliate.city,
    occupation: affiliate.occupation,
    whyJoin: affiliate.whyJoin,
    discountOffered: affiliate.discountOffered,
    couponStatus: affiliate.couponStatus,
    refLink: affiliate.refLink,
    couponExpiryDate: affiliate.couponExpiryDate?.toISOString(),
    expiredCouponCode: affiliate.expiredCouponCode,
    expiredCouponDiscount: affiliate.expiredCouponDiscount,
    expiredCouponExpiryDate: affiliate.expiredCouponExpiryDate?.toISOString(),
  };
}

export function buildAffiliateCouponCode(
  name: string,
  discountValue: number,
  customCode?: string
): string {
  if (customCode?.trim()) {
    return customCode.trim().toUpperCase();
  }

  const prefix = name
    .trim()
    .split(/\s+/)[0]
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 12);

  return `${prefix}${discountValue}`;
}
