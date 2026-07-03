import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { NotFoundException } from "../../common/exceptions";
import { CreateNotificationInput } from "./dto";
import { mapNotification } from "./mappers/notification.mapper";
import { Notification, NotificationDocument, NotificationType } from "./schemas";

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>
  ) {}

  async findAll() {
    const notifications = await this.notificationModel.find().sort({ createdAt: -1 }).limit(50);

    return notifications.map(mapNotification);
  }

  async markAsRead(id: string) {
    const notification = await this.notificationModel.findById(id);
    if (!notification) {
      throw new NotFoundException("Notification");
    }

    notification.isUnread = false;
    await notification.save();
    return mapNotification(notification);
  }

  async clearAll() {
    await this.notificationModel.deleteMany({});
    return { success: true };
  }

  async create(input: CreateNotificationInput): Promise<NotificationDocument> {
    return this.notificationModel.create({
      type: input.type as NotificationType,
      title: input.title,
      message: input.message,
      metadata: input.metadata,
      isUnread: true,
    });
  }
}
