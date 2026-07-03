import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AdminOnly, Public, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { CreateCouponDto, ValidateCouponDto } from "./dto";
import { CouponsService } from "./coupons.service";

@ApiTags("Coupons")
@Controller({ path: "coupons", version: "1" })
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Get()
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "List coupons (admin)" })
  findAll() {
    return this.couponsService.findAll();
  }

  @Public()
  @Post("validate")
  @ApiOperation({ summary: "Validate coupon code" })
  validate(@Body() dto: ValidateCouponDto) {
    return this.couponsService.validate(dto);
  }

  @Post()
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Create coupon (admin)" })
  create(@Body() dto: CreateCouponDto) {
    return this.couponsService.create(dto);
  }

  @Delete(":id")
  @AdminOnly()
  @ApiBearerAuth("access-token")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Deactivate coupon (admin)" })
  remove(@Param("id") id: string) {
    return this.couponsService.remove(id);
  }
}
