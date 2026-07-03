/**
 * Formatting utility for currency in INR
 */
export function formatCurrency(amount: number): string {
  if (amount === 0) return "Free";
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

/**
 * Helper to safely format address object to lines of string
 */
export function formatAddress(address: {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
}): string {
  const parts = [
    address.addressLine1,
    address.addressLine2,
    `${address.city}, ${address.state}`,
    address.postalCode,
  ];
  return parts.filter((p) => p && p.trim() !== "").join("<br/>");
}
