import { Body, Controller, Get, Param, Patch, Post, Query, Res } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Response } from "express";
import {
  AdminOnly,
  CurrentUser,
  CustomerOnly,
  OptionalAuth,
  Public,
  Roles,
} from "../../common/decorators";
import { AuthAudience, UserRole } from "../../common/enums";
import { JwtPayload } from "@/types";
import {
  CreateOrderDto,
  OrderQueryDto,
  UpdateOrderStatusDto,
  UpdateOrderCommissionStatusDto,
  BulkPayCommissionsDto,
} from "./dto";
import { OrdersService } from "./orders.service";

@ApiTags("Orders")
@Controller({ path: "orders", version: "1" })
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @OptionalAuth()
  @Get()
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "List orders (admin all, customer own history)" })
  findAll(@Query() query: OrderQueryDto, @CurrentUser() user?: JwtPayload) {
    const isAdmin = user?.audience === AuthAudience.Admin;
    return this.ordersService.findAll(query, user?.sub, isAdmin);
  }

  @Get("export")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Export orders to CSV (admin)" })
  async export(@Res() res: Response, @Query() query: OrderQueryDto) {
    const csvContent = await this.ordersService.exportCsv(query);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="orders.csv"');
    return res.status(200).send(csvContent);
  }

  @OptionalAuth()
  @Get(":id")
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "Get order by ID" })
  findOne(@Param("id") id: string, @CurrentUser() user?: JwtPayload) {
    const isAdmin = user?.audience === AuthAudience.Admin;
    return this.ordersService.findOne(id, user?.sub, isAdmin);
  }

  @CustomerOnly()
  @ApiBearerAuth("access-token")
  @Post()
  @ApiOperation({ summary: "Create order (customer checkout only)" })
  create(@Body() dto: CreateOrderDto, @CurrentUser() user: JwtPayload) {
    return this.ordersService.create(dto, user.sub, user.email);
  }

  @Patch("bulk-commission-pay")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Bulk pay coupon order commissions (admin)" })
  bulkPayCommissions(@Body() dto: BulkPayCommissionsDto) {
    return this.ordersService.bulkPayCommissions(dto);
  }

  @Patch(":id/status")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Update order status (admin)" })
  updateStatus(@Param("id") id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.ordersService.updateStatus(id, dto);
  }

  @Patch(":id/commission-status")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Update order commission status (admin)" })
  updateCommissionStatus(@Param("id") id: string, @Body() dto: UpdateOrderCommissionStatusDto) {
    return this.ordersService.updateCommissionStatus(id, dto);
  }
}
