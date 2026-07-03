import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";
import { Readable } from "stream";
import { CLOUDINARY_CONFIG_KEY } from "../../config/cloudinary.config";

export interface UploadResult {
  url: string;
  publicId: string;
  format: string;
  width: number;
  height: number;
}

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>(`${CLOUDINARY_CONFIG_KEY}.cloudName`),
      api_key: this.configService.get<string>(`${CLOUDINARY_CONFIG_KEY}.apiKey`),
      api_secret: this.configService.get<string>(`${CLOUDINARY_CONFIG_KEY}.apiSecret`),
    });
  }

  async uploadImage(file: Express.Multer.File): Promise<UploadResult> {
    try {
      // Optimize image and convert to WebP using sharp (quality: 80)
      const webpBuffer = await sharp(file.buffer).webp({ quality: 80 }).toBuffer();

      // Upload the optimized buffer directly to Cloudinary using a stream
      return new Promise<UploadResult>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "taybeen_media",
            format: "webp",
            resource_type: "image",
          },
          (error, result) => {
            if (error) {
              this.logger.error("Cloudinary upload failed:", error);
              return reject(error);
            }
            if (!result) {
              this.logger.error("Cloudinary upload returned empty response");
              return reject(new Error("Empty response from Cloudinary"));
            }
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
              format: result.format,
              width: result.width,
              height: result.height,
            });
          }
        );

        // Pipe optimized buffer into Cloudinary upload stream
        Readable.from(webpBuffer).pipe(uploadStream);
      });
    } catch (error) {
      this.logger.error("Image processing and upload failed:", error);
      throw error;
    }
  }
}
