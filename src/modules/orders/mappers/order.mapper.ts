import { formatJoinedDate, getInitials } from "../../../shared/utils/name.util";
import { OrderDocument } from "../schemas/order.schema";
import { AdminOrderResponseDto } from "../dto";
import { formatAddressLine } from "../utils/order.util";

export function mapAdminOrder(order: OrderDocument): AdminOrderResponseDto {
  return {
    id: order._id.toString(),
    hexId: order.hexId,
    customerName: order.customerName,
    customerInitial: getInitials(order.customerName),
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone ?? "",
    date: formatJoinedDate(order.createdAt),
    itemsCount: order.itemsCount,
    totalAmount: order.total,
    status: order.status,
    paymentMethod: order.paymentMethod,
    shippingAddress: formatAddressLine(order.shippingAddress),
    billingAddress: order.billingAddress ? formatAddressLine(order.billingAddress) : undefined,
    subtotal: order.subtotal,
    shipping: order.shipping === 0 ? "Free" : order.shipping,
    tax: order.tax,
    total: order.total,
    items: order.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      image: item.image,
      weight: item.weight,
    })),
    couponCode: order.couponCode,
    commissionStatus: order.commissionStatus,
  };
}

export function mapCustomerOrder(order: OrderDocument) {
  return {
    id: order._id.toString(),
    hexId: order.hexId,
    placedOn: formatJoinedDate(order.createdAt),
    itemsCount: order.itemsCount,
    status: order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    subtotal: order.subtotal,
    shippingCost: order.shipping,
    gst: order.tax,
    discount: order.discount,
    total: order.total,
    giftMessage: order.giftMessage,
    couponCode: order.couponCode,
    items: order.items.map((item) => ({
      id: item.productId ?? item.sku ?? item.name,
      name: item.name,
      weight: item.weight ?? "",
      quantity: item.quantity,
      price: item.price,
      image: item.image,
    })),
    shippingAddress: order.shippingAddress,
    billingAddress: order.billingAddress ?? order.shippingAddress,
  };
}
