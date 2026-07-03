import { ReviewDocument } from "../schemas";

export function mapReview(review: ReviewDocument) {
  const name = review.customerName.trim();
  return {
    id: review._id.toString(),
    customerName: name,
    customerInitial: name.charAt(0).toUpperCase() || "?",
    customerEmail: review.customerEmail,
    customerPhone: review.customerPhone,
    productName: review.productName,
    date: review.createdAt.toISOString(),
    status: review.status,
    orderId: review.orderId,
    rating: review.rating,
    comment: review.comment,
    images: review.images,
    selectedImage: review.selectedImage || "",
  };
}
