import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { AdminOnly, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { MediaService, UploadResult } from "./media.service";

@ApiTags("Media")
@ApiBearerAuth("access-token")
@Controller({ path: "media", version: "1" })
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post("upload")
  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @UseInterceptors(FileInterceptor("file"))
  @ApiConsumes("multipart/form-data")
  @ApiOperation({ summary: "Upload and optimize media image (avif, max 5MB)" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: "Image uploaded and optimized successfully" })
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB max
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp|avif)$/i }),
        ],
      })
    )
    file: Express.Multer.File
  ): Promise<UploadResult> {
    return this.mediaService.uploadImage(file);
  }
}
