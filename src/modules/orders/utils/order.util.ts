import { Model } from "mongoose";

export async function generateOrderHexId(orderModel: Model<unknown>): Promise<string> {
  const year = new Date().getFullYear().toString().slice(-2);
  const prefix = `ORD-${year}-`;

  const latestOrder = await orderModel
    .findOne({ hexId: new RegExp(`^${prefix}`) })
    .sort({ createdAt: -1 })
    .select("hexId");

  if (!latestOrder || typeof latestOrder !== "object" || !("hexId" in latestOrder)) {
    return `${prefix}00001`;
  }

  const latestHexId = (latestOrder as { hexId: string }).hexId;
  const sequence = parseInt(latestHexId.replace(prefix, ""), 10);
  const nextSequence = Number.isNaN(sequence) ? 1 : sequence + 1;

  return `${prefix}${String(nextSequence).padStart(5, "0")}`;
}

export function formatAddressLine(address: {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}): string {
  return `${address.street}, ${address.city}, ${address.state} ${address.postalCode}, ${address.country}`;
}

export const DEFAULT_GST_PERCENT = 5;
export const DEFAULT_SHIPPING_COST = 49;
