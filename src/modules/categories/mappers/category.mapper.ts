import { CategoryDocument } from "../schemas/category.schema";
import { CategoryResponseDto } from "../dto";

export function mapCategoryResponse(category: CategoryDocument): CategoryResponseDto {
  return {
    id: category._id.toString(),
    name: category.name,
    slug: category.slug,
    description: category.description,
    isActive: category.isActive,
    gstPercent: category.gstPercent ?? 0,
  };
}
