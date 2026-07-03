import { Controller, Get, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AdminOnly, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { DashboardService } from "./dashboard.service";

@ApiTags("Dashboard")
@ApiBearerAuth("access-token")
@Controller({ path: "dashboard", version: "1" })
@AdminOnly()
@Roles(UserRole.SuperAdmin, UserRole.Admin)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("analytics")
  @ApiOperation({ summary: "Get aggregated dashboard analytics data (admin only)" })
  getAnalytics(@Query("preset") preset: string = "Monthly") {
    return this.dashboardService.getAnalytics(preset);
  }
}
