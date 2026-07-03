import { Body, Controller, Headers, Post, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Request } from "express";
import { Public } from "../../common/decorators";
import { CreatePaymentOrderDto, VerifyPaymentDto } from "./dto";
import { PaymentsService } from "./payments.service";

interface RequestWithRawBody extends Request {
  rawBody?: string;
}

@ApiTags("Payments")
@Controller({ path: "payments", version: "1" })
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Public()
  @Post("orders")
  @ApiOperation({ summary: "Create Razorpay order for checkout" })
  createPaymentOrder(@Body() dto: CreatePaymentOrderDto) {
    return this.paymentsService.createPaymentOrder(dto);
  }

  @Public()
  @Post("verify")
  @ApiOperation({ summary: "Verify Razorpay payment signature" })
  verifyPayment(@Body() dto: VerifyPaymentDto) {
    return this.paymentsService.verifyPayment(dto);
  }

  @Public()
  @Post("webhook")
  @ApiOperation({ summary: "Razorpay webhook handler" })
  handleWebhook(
    @Req() request: RequestWithRawBody,
    @Headers("x-razorpay-signature") signature?: string
  ) {
    const rawBody =
      request.rawBody ||
      (typeof request.body === "string" ? request.body : JSON.stringify(request.body));
    return this.paymentsService.handleWebhook(rawBody, signature);
  }
}
