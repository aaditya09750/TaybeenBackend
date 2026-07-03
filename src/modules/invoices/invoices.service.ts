import { Injectable, ForbiddenException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { NotFoundException } from "../../common/exceptions";
import { Order, OrderDocument } from "../orders/schemas/order.schema";
import { generateInvoicePdf } from "./templates";

@Injectable()
export class InvoicesService {
  constructor(@InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>) {}

  async getInvoicePdf(orderId: string, userId?: string, isAdmin = false): Promise<Buffer> {
    const isObjectId = Types.ObjectId.isValid(orderId);
    const order = await this.orderModel.findOne({
      ...(isObjectId ? { _id: orderId } : { hexId: orderId }),
    });

    if (!order) {
      throw new NotFoundException("Order");
    }

    if (!isAdmin && order.userId !== userId) {
      throw new ForbiddenException("You do not have access to this invoice");
    }

    return generateInvoicePdf(order);
  }
}
