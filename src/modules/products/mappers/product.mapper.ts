import { ProductDocument } from "../schemas/product.schema";
import { AdminProductResponseDto, StorefrontProductResponseDto } from "../dto";
import { calculateOriginalPrice, calculateProfitPercent } from "../utils/product.util";

export function mapAdminProduct(product: ProductDocument): AdminProductResponseDto {
  const primaryImage = product.image ?? product.images?.[0];
  const weight = product.weightOptions?.[0] ?? product.unit;

  return {
    id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    category: product.category,
    price: product.price,
    costPrice: product.costPrice,
    discount: product.discount,
    adminProfit: product.adminProfit ?? 0,
    profitPercent: calculateProfitPercent(product.costPrice, product.price),
    originalPrice: calculateOriginalPrice(product.price, product.discount),
    shippingCost: product.shippingCost ?? 0,
    packagingCost: product.packagingCost ?? 0,
    miscellaneous: product.miscellaneous ?? 0,
    stock: product.stock,
    unit: product.unit,
    status: product.status,
    image: primaryImage,
    images: product.images ?? [],
    description: product.description,
    benefits: product.benefits ?? [],
    isActive: product.isActive,
    weight,
    weightOptions: product.weightOptions ?? [],
    rating: product.rating ?? 0,
    reviewsCount: product.reviewsCount ?? 0,
    badge: product.badge,
    badgeColor: product.badgeColor,
    variants: product.variants?.map((variant) => ({
      id: variant.sku,
      name: variant.name,
      sku: variant.sku,
      price: variant.price,
      stock: variant.stock,
      weight: variant.weight,
    })),
    gstPercent: product.gstPercent ?? 0,
  };
}

export function mapStorefrontProduct(product: ProductDocument): StorefrontProductResponseDto {
  const primaryImage = product.image ?? product.images?.[0] ?? "";
  const weight = product.weightOptions?.[0] ?? product.unit;

  return {
    id: product._id.toString(),
    name: product.name,
    description: product.description ?? "",
    price: product.price,
    originalPrice: calculateOriginalPrice(product.price, product.discount),
    weight,
    rating: product.rating ?? 0,
    reviewsCount: product.reviewsCount ?? 0,
    image: primaryImage,
    badge: product.badge,
    badgeColor: product.badgeColor,
    category: product.category,
    stock: product.stock,
    images: product.images ?? (primaryImage ? [primaryImage] : []),
    benefits: product.benefits ?? [],
    weightOptions: product.weightOptions ?? [],
    variants: product.variants?.map((variant) => ({
      id: variant.sku,
      name: variant.name,
      sku: variant.sku,
      price: variant.price,
      stock: variant.stock,
      weight: variant.weight,
    })),
    gstPercent: product.gstPercent ?? 0,
  };
}
