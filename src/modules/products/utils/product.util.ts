import { ProductStatus } from "../../../common/enums";

const DEFAULT_LOW_STOCK_THRESHOLD = 10;

export function resolveProductStatus(
  stock: number,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD
): ProductStatus {
  if (stock <= 0) {
    return ProductStatus.OutOfStock;
  }

  if (stock <= lowStockThreshold) {
    return ProductStatus.LowStock;
  }

  return ProductStatus.InStock;
}

export function calculateOriginalPrice(price: number, discountPercent: number): number | undefined {
  if (!discountPercent || discountPercent <= 0) {
    return undefined;
  }

  const original = price / (1 - discountPercent / 100);
  return Math.round(original * 100) / 100;
}

export function calculateProfitPercent(costPrice: number, sellingPrice: number): number {
  if (costPrice <= 0) {
    return 0;
  }

  return Math.round(((sellingPrice - costPrice) / costPrice) * 10000) / 100;
}
