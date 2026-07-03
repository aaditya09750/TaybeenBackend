import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { BusinessException } from "../../common/exceptions";
import {
  CUSTOMIZATION_KEY,
  CUSTOMIZATION_SECTIONS,
  CustomizationSection,
  CustomizationSettings,
  CustomizationDocument,
} from "./schemas";
import { HeroCustomizationDto } from "./dto";

@Injectable()
export class CustomizationService {
  constructor(
    @InjectModel(CustomizationSettings.name)
    private readonly customizationModel: Model<CustomizationDocument>
  ) {}

  async findAll() {
    const settings = await this.getOrCreateSettings();
    return this.mapSettings(settings);
  }

  async updateSection(section: string, data: Record<string, unknown>) {
    if (!CUSTOMIZATION_SECTIONS.includes(section as CustomizationSection)) {
      throw new BusinessException(`Invalid customization section: ${section}`);
    }

    if (section === "hero") {
      const heroDto = plainToInstance(HeroCustomizationDto, data);
      const errors = await validate(heroDto);
      if (errors.length > 0) {
        const errorMessages = errors
          .map((err) => Object.values(err.constraints ?? {}).join(", "))
          .join("; ");
        throw new BusinessException(`Validation failed for hero section: ${errorMessages}`);
      }
    }

    const settings = await this.getOrCreateSettings();
    settings.set(section, data);
    await settings.save();

    return this.mapSettings(settings);
  }

  private async getOrCreateSettings(): Promise<CustomizationDocument> {
    let settings = await this.customizationModel.findOne({ key: CUSTOMIZATION_KEY });

    if (!settings) {
      settings = await this.customizationModel.create({ key: CUSTOMIZATION_KEY });
    }

    return settings;
  }

  private mapSettings(settings: CustomizationDocument) {
    return {
      hero: settings.hero ?? {},
      story: settings.story ?? {},
      offer: settings.offer ?? {},
      delivery: settings.delivery ?? {},
      gifting: settings.gifting ?? {},
    };
  }
}
