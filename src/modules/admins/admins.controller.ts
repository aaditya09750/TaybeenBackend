import { Get, Controller, Patch, Body } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AdminOnly, CurrentUserId, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { AdminsService } from "./admins.service";
import { UpdateAdminProfileDto } from "./dto";

@ApiTags("Admins")
@ApiBearerAuth("access-token")
@AdminOnly()
@Controller({ path: "admins", version: "1" })
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  @Get()
  @Roles(UserRole.SuperAdmin)
  @ApiOperation({ summary: "List admin users" })
  findAll() {
    return this.adminsService.findAll();
  }

  @Get("me")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Get current admin profile" })
  getProfile(@CurrentUserId() adminId: string) {
    return this.adminsService.getProfile(adminId);
  }

  @Patch("profile")
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiOperation({ summary: "Update admin profile" })
  updateProfile(@CurrentUserId() adminId: string, @Body() dto: UpdateAdminProfileDto) {
    return this.adminsService.updateProfile(adminId, dto);
  }
}
