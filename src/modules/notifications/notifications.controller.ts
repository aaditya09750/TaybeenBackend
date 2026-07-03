import { Controller, Get, Param, Patch, Delete } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AdminOnly, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { NotificationsService } from "./notifications.service";

@ApiTags("Notifications")
@Controller({ path: "notifications", version: "1" })
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Get("")
  @ApiOperation({ summary: "List admin notifications" })
  findAll() {
    return this.notificationsService.findAll();
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Patch(":id/read")
  @ApiOperation({ summary: "Mark notification as read" })
  markAsRead(@Param("id") id: string) {
    return this.notificationsService.markAsRead(id);
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Delete("")
  @ApiOperation({ summary: "Clear all notifications" })
  clearAll() {
    return this.notificationsService.clearAll();
  }
}
