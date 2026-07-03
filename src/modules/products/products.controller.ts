import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { AdminOnly, CurrentUser, OptionalAuth, Public, Roles } from "../../common/decorators";
import { AuthAudience, UserRole } from "../../common/enums";
import { JwtPayload } from "@/types";
import {
  AdminProductResponseDto,
  CreateProductDto,
  ProductQueryDto,
  StorefrontProductResponseDto,
  UpdateProductDto,
  UpdateProductStockDto,
} from "./dto";
import { ProductsService } from "./products.service";

@ApiTags("Products")
@Controller({ path: "products", version: "1" })
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @OptionalAuth()
  @Get()
  @ApiOperation({ summary: "List products (public catalog or admin inventory with token)" })
  findAll(@Query() query: ProductQueryDto, @CurrentUser() user?: JwtPayload) {
    const isAdmin = user?.audience === AuthAudience.Admin;
    return this.productsService.findAll(query, isAdmin);
  }

  @Public()
  @OptionalAuth()
  @Get(":id")
  @ApiOperation({ summary: "Get product by ID" })
  @ApiResponse({ status: 200, type: StorefrontProductResponseDto })
  findOne(@Param("id") id: string, @CurrentUser() user?: JwtPayload) {
    const isAdmin = user?.audience === AuthAudience.Admin;
    return this.productsService.findOne(id, isAdmin);
  }

  @Post()
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Create product (admin)" })
  @ApiResponse({ status: 201, type: AdminProductResponseDto })
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Put(":id")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Update product (admin)" })
  update(@Param("id") id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  @Delete(":id")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Hard-delete product (admin)" })
  remove(@Param("id") id: string) {
    return this.productsService.remove(id);
  }

  @Patch(":id/stock")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Update product stock (admin)" })
  updateStock(@Param("id") id: string, @Body() dto: UpdateProductStockDto) {
    return this.productsService.updateStock(id, dto);
  }
}
