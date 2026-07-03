import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { BusinessException, ConflictException, NotFoundException } from "../../common/exceptions";
import { generateUniqueSlug } from "../../shared/utils/slug.util";
import { CreateCategoryDto, UpdateCategoryDto } from "./dto";
import { mapCategoryResponse } from "./mappers/category.mapper";
import { Category, CategoryDocument } from "./schemas";
import { Product, ProductDocument } from "../products/schemas/product.schema";

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>
  ) {}

  async findAll(includeInactive = false) {
    if (includeInactive) {
      const categories = await this.categoryModel.find({}).sort({ name: 1 });
      return categories.map(mapCategoryResponse);
    }

    const activeCategoryNames = await this.productModel.distinct("category", { isActive: true });
    const lowerActiveNames = activeCategoryNames.map((name: string) => name.toLowerCase());

    const categories = await this.categoryModel.find({ isActive: true }).sort({ name: 1 });

    const filteredCategories = categories.filter((cat) =>
      lowerActiveNames.includes(cat.name.toLowerCase())
    );

    return filteredCategories.map(mapCategoryResponse);
  }

  async create(dto: CreateCategoryDto) {
    const slug = await generateUniqueSlug(dto.name, this.categoryModel);

    try {
      const category = await this.categoryModel.create({
        name: dto.name.trim(),
        slug,
        description: dto.description?.trim() ?? "",
        isActive: dto.isActive ?? true,
        gstPercent: dto.gstPercent ?? 0,
      });

      return mapCategoryResponse(category);
    } catch {
      throw new ConflictException("Category with this name already exists");
    }
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.findByIdOrFail(id);

    if (dto.name && dto.name.trim() !== category.name) {
      category.slug = await generateUniqueSlug(dto.name, this.categoryModel, id);
      category.name = dto.name.trim();
    }

    if (dto.description !== undefined) {
      category.description = dto.description.trim();
    }

    if (dto.isActive !== undefined) {
      category.isActive = dto.isActive;
    }

    if (dto.gstPercent !== undefined) {
      category.gstPercent = dto.gstPercent;
    }

    await category.save();
    return mapCategoryResponse(category);
  }

  async remove(id: string) {
    const category = await this.findByIdOrFail(id);

    if (category.name.toLowerCase() === "others") {
      throw new BusinessException("Cannot delete default 'Others' category");
    }

    // Ensure default "Others" category exists
    let defaultCategory = await this.categoryModel.findOne({
      name: { $regex: new RegExp("^others$", "i") },
    });

    if (!defaultCategory) {
      const slug = await generateUniqueSlug("Others", this.categoryModel);
      defaultCategory = await this.categoryModel.create({
        name: "Others",
        slug,
        description: "Default category for items without a specific category",
        isActive: true,
      });
    }

    // Re-associate products: update any matching product category to "Others"
    await this.productModel.updateMany(
      { category: { $regex: new RegExp("^" + this.escapeRegExp(category.name) + "$", "i") } },
      { category: defaultCategory.name }
    );

    // Hard delete the category
    await this.categoryModel.deleteOne({ _id: category._id });

    return mapCategoryResponse(category);
  }

  private escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  private async findByIdOrFail(id: string): Promise<CategoryDocument> {
    const category = await this.categoryModel.findById(id);

    if (!category) {
      throw new NotFoundException("Category");
    }

    return category;
  }
}
