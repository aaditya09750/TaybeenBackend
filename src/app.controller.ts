import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Public } from "./common/decorators";
import { AppService } from "./app.service";
import { ContactDto } from "./common/dto";

@ApiTags("Root")
@Controller({ version: "1" })
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: "API root — service info" })
  getRoot() {
    return this.appService.getInfo();
  }

  @Public()
  @Post("contact")
  @ApiOperation({ summary: "Submit contact form (sends email to admin)" })
  contact(@Body() dto: ContactDto) {
    return this.appService.handleContactForm(dto);
  }
}
