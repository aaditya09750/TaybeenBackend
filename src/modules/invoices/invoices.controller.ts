import { Controller, Get, Param, Res } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Response } from "express";
import { CurrentUser } from "../../common/decorators";
import { AuthAudience } from "../../common/enums";
import { JwtPayload } from "@/types";
import { InvoicesService } from "./invoices.service";

@ApiTags("Invoices")
@Controller({ path: "invoices", version: "1" })
@ApiBearerAuth("access-token")
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get("download/:orderId")
  @ApiOperation({ summary: "Download order invoice PDF" })
  async downloadInvoice(
    @Param("orderId") orderId: string,
    @Res() res: Response,
    @CurrentUser() user: JwtPayload
  ) {
    const isAdmin = user.audience === AuthAudience.Admin;
    const pdfBuffer = await this.invoicesService.getInvoicePdf(orderId, user.sub, isAdmin);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="invoice-${orderId}.pdf"`);
    return res.status(200).send(pdfBuffer);
  }
}
