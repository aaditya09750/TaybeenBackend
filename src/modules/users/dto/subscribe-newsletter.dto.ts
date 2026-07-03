import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty } from "class-validator";

export class SubscribeNewsletterDto {
  @ApiProperty({ example: "customer@example.com" })
  @IsNotEmpty()
  @IsEmail()
  email: string;
}
