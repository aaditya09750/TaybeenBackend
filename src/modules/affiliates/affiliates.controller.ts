import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AdminOnly, CurrentUser, CurrentUserId, Public, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { JwtPayload } from "@/types";
import { ApplyAffiliateDto, GenerateAffiliateCouponDto, UpdateAffiliateStatusDto } from "./dto";
import { AffiliatesService } from "./affiliates.service";

@ApiTags("Affiliates")
@Controller({ path: "affiliates", version: "1" })
export class AffiliatesController {
  constructor(private readonly affiliatesService: AffiliatesService) {}

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Get("")
  @ApiOperation({ summary: "List affiliates (admin)" })
  findAll() {
    return this.affiliatesService.findAll();
  }

  @Public()
  @Post("apply")
  @ApiOperation({ summary: "Apply for affiliate program" })
  apply(@Body() dto: ApplyAffiliateDto, @CurrentUserId() userId?: string) {
    return this.affiliatesService.apply(dto, userId);
  }

  @Get("my-dashboard")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Affiliate dashboard (customer)" })
  getDashboard(@CurrentUser() user: JwtPayload) {
    return this.affiliatesService.getDashboard(user.sub, user.email);
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Post(":id/coupon")
  @ApiOperation({ summary: "Generate affiliate coupon (admin)" })
  generateCoupon(@Param("id") id: string, @Body() dto: GenerateAffiliateCouponDto) {
    return this.affiliatesService.generateCoupon(id, dto);
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Patch(":id/status")
  @ApiOperation({ summary: "Update affiliate status (admin)" })
  updateStatus(@Param("id") id: string, @Body() dto: UpdateAffiliateStatusDto) {
    return this.affiliatesService.updateStatus(id, dto);
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Delete(":id/coupon")
  @ApiOperation({ summary: "Remove affiliate coupon (admin)" })
  removeCoupon(@Param("id") id: string) {
    return this.affiliatesService.removeCoupon(id);
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Get(":id")
  @ApiOperation({ summary: "Get affiliate details (admin)" })
  findOne(@Param("id") id: string) {
    return this.affiliatesService.findOne(id);
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Delete(":id")
  @ApiOperation({ summary: "Delete affiliate application (admin)" })
  deleteAffiliate(@Param("id") id: string) {
    return this.affiliatesService.deleteAffiliate(id);
  }
}
