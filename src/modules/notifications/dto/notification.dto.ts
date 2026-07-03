import { ApiProperty } from "@nestjs/swagger";

export class NotificationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  message: string;

  @ApiProperty()
  time: string;

  @ApiProperty()
  isUnread: boolean;
}

export class CreateNotificationInput {
  type: "dispatch" | "alert" | "partner" | "review";
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}
