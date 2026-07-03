import { Body, Controller, Get, Param, Put, Query, Delete, Patch, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { AdminOnly, CurrentUserId, CustomerOnly, Roles, Public } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { CustomersService } from "./customers.service";
import {
  CustomerQueryDto,
  CustomerResponseDto,
  UpdateCustomerBillingDto,
  UpdateCustomerProfileDto,
  SubscribeNewsletterDto,
} from "./dto";

@ApiTags("Customers")
@ApiBearerAuth("access-token")
@Controller({ path: "customers", version: "1" })
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Public()
  @Post("newsletter/subscribe")
  @ApiOperation({ summary: "Subscribe to newsletter (public)" })
  subscribeNewsletter(@Body() dto: SubscribeNewsletterDto) {
    return this.customersService.subscribeNewsletter(dto);
  }

  @Get()
  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "List customers (admin)" })
  findAll(@Query() query: CustomerQueryDto) {
    return this.customersService.findAll(query);
  }

  @Get("me")
  @CustomerOnly()
  @ApiOperation({ summary: "Get current customer profile" })
  @ApiResponse({ status: 200, type: CustomerResponseDto })
  getMe(@CurrentUserId() userId: string) {
    return this.customersService.findOne(userId);
  }

  @Get(":id")
  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Get customer by ID (admin)" })
  @ApiResponse({ status: 200, type: CustomerResponseDto })
  findOne(@Param("id") id: string) {
    return this.customersService.findOne(id);
  }

  @Put("profile")
  @CustomerOnly()
  @ApiOperation({ summary: "Update customer profile" })
  @ApiResponse({ status: 200, type: CustomerResponseDto })
  updateProfile(@CurrentUserId() userId: string, @Body() dto: UpdateCustomerProfileDto) {
    return this.customersService.updateProfile(userId, dto);
  }

  @Put("billing")
  @CustomerOnly()
  @ApiOperation({ summary: "Update billing and shipping address" })
  @ApiResponse({ status: 200, type: CustomerResponseDto })
  updateBilling(@CurrentUserId() userId: string, @Body() dto: UpdateCustomerBillingDto) {
    return this.customersService.updateBilling(userId, dto);
  }

  @Delete(":id")
  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Delete (soft-delete/deactivate) customer by ID (admin)" })
  @ApiResponse({ status: 200, type: CustomerResponseDto })
  remove(@Param("id") id: string) {
    return this.customersService.remove(id);
  }

  @Patch(":id/enable")
  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Re-enable customer by ID (admin)" })
  @ApiResponse({ status: 200, type: CustomerResponseDto })
  enable(@Param("id") id: string) {
    return this.customersService.enable(id);
  }
}
