import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model } from "mongoose";
import { buildPaginationMeta } from "../../common/dto";
import { ReviewStatus } from "../../common/enums";
import { BusinessException, NotFoundException } from "../../common/exceptions";
import { NotificationsService } from "../notifications/notifications.service";
import { Order, OrderDocument } from "../orders/schemas";
import { Product, ProductDocument } from "../products/schemas";
import {
  CreateReviewDto,
  ReviewQueryDto,
  ReviewsKpisResponseDto,
  UpdateReviewStatusDto,
} from "./dto";
import { mapReview } from "./mappers/review.mapper";
import { Review, ReviewDocument } from "./schemas";
import { Category, CategoryDocument } from "../categories/schemas/category.schema";

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private readonly reviewModel: Model<ReviewDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    private readonly notificationsService: NotificationsService
  ) {}

  async findAll(query: ReviewQueryDto, isAdmin = false) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const filter: FilterQuery<ReviewDocument> = {};

    if (isAdmin) {
      if (query.status) filter.status = query.status;
    } else {
      filter.status = ReviewStatus.Approved;
    }

    if (query.productId) {
      filter.productId = query.productId;
    }

    const [reviews, total, kpis] = await Promise.all([
      this.reviewModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      this.reviewModel.countDocuments(filter),
      isAdmin ? this.getReviewsKpis() : undefined,
    ]);

    return {
      data: reviews.map(mapReview),
      meta: buildPaginationMeta(page, limit, total),
      ...(kpis ? { kpis } : {}),
    };
  }

  async create(dto: CreateReviewDto, userId?: string) {
    let productName = "";
    const isGeneral = dto.orderId === "general-review";

    const product = await this.productModel.findOne({ _id: dto.productId, isActive: true });
    if (product) {
      productName = product.name;
    } else {
      const category = await this.categoryModel.findById(dto.productId);
      if (category) {
        productName = category.name;
      } else {
        throw new BusinessException("Product or Category not found");
      }
    }

    if (!isGeneral) {
      const order = await this.orderModel.findById(dto.orderId);
      if (!order) {
        throw new BusinessException("Order not found");
      }

      if (product) {
        const orderHasProduct = order.items.some((item) => item.productId === dto.productId);
        if (!orderHasProduct) {
          throw new BusinessException("This product was not part of the specified order");
        }
      }

      const existing = await this.reviewModel.findOne({
        orderId: dto.orderId,
        productId: dto.productId,
      });

      if (existing) {
        throw new BusinessException("A review already exists for this product and order");
      }
    }

    const review = await this.reviewModel.create({
      productId: dto.productId,
      productName: productName,
      orderId: dto.orderId,
      userId,
      customerName: dto.customerName.trim(),
      customerEmail: dto.customerEmail.trim().toLowerCase(),
      customerPhone: dto.customerPhone?.trim() ?? "",
      rating: dto.rating,
      comment: dto.comment.trim(),
      images: dto.images ?? [],
      status: ReviewStatus.Pending,
    });

    await this.notificationsService.create({
      type: "review",
      title: "New review submitted",
      message: `${review.customerName} submitted a review for ${productName}`,
    });

    return mapReview(review);
  }

  async updateStatus(id: string, dto: UpdateReviewStatusDto) {
    const review = await this.findReviewById(id);
    const previousStatus = review.status;
    review.status = dto.status;
    if (dto.selectedImage !== undefined) {
      review.selectedImage = dto.selectedImage;
    }
    await review.save();

    if (dto.status === ReviewStatus.Approved && previousStatus !== ReviewStatus.Approved) {
      await this.recalculateProductRating(review.productId);
    }

    if (previousStatus === ReviewStatus.Approved && dto.status !== ReviewStatus.Approved) {
      await this.recalculateProductRating(review.productId);
    }

    return mapReview(review);
  }

  async remove(id: string) {
    const review = await this.findReviewById(id);
    await this.reviewModel.findByIdAndDelete(id);
    await this.recalculateProductRating(review.productId);
    return mapReview(review);
  }

  private async recalculateProductRating(productId: string): Promise<void> {
    const [stats] = await this.reviewModel.aggregate<{ avgRating: number; count: number }>([
      { $match: { productId, status: ReviewStatus.Approved } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    const productExists = await this.productModel.exists({ _id: productId });
    if (productExists) {
      await this.productModel.findByIdAndUpdate(productId, {
        rating: Math.round((stats?.avgRating ?? 0) * 10) / 10,
        reviewsCount: stats?.count ?? 0,
      });
    }
  }

  private async findReviewById(id: string): Promise<ReviewDocument> {
    const review = await this.reviewModel.findById(id);
    if (!review) {
      throw new NotFoundException("Review");
    }
    return review;
  }

  private async getReviewsKpis(): Promise<ReviewsKpisResponseDto> {
    const [stats] = await this.reviewModel.aggregate<{
      totalReviews: number;
      pendingCount: number;
      approvedCount: number;
      rejectedCount: number;
    }>([
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          pendingCount: {
            $sum: { $cond: [{ $eq: ["$status", ReviewStatus.Pending] }, 1, 0] },
          },
          approvedCount: {
            $sum: { $cond: [{ $eq: ["$status", ReviewStatus.Approved] }, 1, 0] },
          },
          rejectedCount: {
            $sum: { $cond: [{ $eq: ["$status", ReviewStatus.Rejected] }, 1, 0] },
          },
        },
      },
    ]);

    return {
      totalReviews: stats?.totalReviews ?? 0,
      pendingCount: stats?.pendingCount ?? 0,
      approvedCount: stats?.approvedCount ?? 0,
      rejectedCount: stats?.rejectedCount ?? 0,
    };
  }
}
