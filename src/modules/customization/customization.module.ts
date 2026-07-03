import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { CustomizationController } from "./customization.controller";
import { CustomizationService } from "./customization.service";
import { CustomizationSettings, CustomizationSchema } from "./schemas";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: CustomizationSettings.name, schema: CustomizationSchema }]),
  ],
  controllers: [CustomizationController],
  providers: [CustomizationService],
  exports: [CustomizationService],
})
export class CustomizationModule {}
