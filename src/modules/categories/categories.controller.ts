import { Body, Controller, Delete, Get, Param, Post, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AdminOnly, Public, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto, UpdateCategoryDto } from "./dto";

@ApiTags("Categories")
@Controller({ path: "categories", version: "1" })
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: "List active categories (public)" })
  findAllPublic() {
    return this.categoriesService.findAll(false);
  }

  @Get("manage")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "List all categories including inactive (admin)" })
  findAllAdmin() {
    return this.categoriesService.findAll(true);
  }

  @Post()
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Create category (admin)" })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  @Put(":id")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Update category (admin)" })
  update(@Param("id") id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.update(id, dto);
  }

  @Delete(":id")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Hard-delete category and re-associate products to 'Others' (admin)" })
  remove(@Param("id") id: string) {
    return this.categoriesService.remove(id);
  }
}
