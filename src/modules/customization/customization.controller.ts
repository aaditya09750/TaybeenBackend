import { Body, Controller, Get, Param, Put } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { AdminOnly, Public, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { CustomizationService } from "./customization.service";

@ApiTags("Customization")
@Controller({ path: "customization", version: "1" })
export class CustomizationController {
  constructor(private readonly customizationService: CustomizationService) {}

  @Public()
  @Get("")
  @ApiOperation({ summary: "Get storefront customization settings" })
  findAll() {
    return this.customizationService.findAll();
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Put(":section")
  @ApiOperation({ summary: "Update customization section (admin)" })
  updateSection(@Param("section") section: string, @Body() body: Record<string, unknown>) {
    return this.customizationService.updateSection(section, body);
  }
}
