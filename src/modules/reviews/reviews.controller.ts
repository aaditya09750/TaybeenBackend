import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Delete,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags, ApiConsumes, ApiBody } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { Throttle } from "@nestjs/throttler";
import {
  AdminOnly,
  CurrentUser,
  CurrentUserId,
  CustomerOnly,
  OptionalAuth,
  Public,
  Roles,
} from "../../common/decorators";
import { AuthAudience, UserRole } from "../../common/enums";
import { JwtPayload } from "@/types";
import { CreateReviewDto, ReviewQueryDto, UpdateReviewStatusDto } from "./dto";
import { ReviewsService } from "./reviews.service";
import { MediaService } from "../media/media.service";

@ApiTags("Reviews")
@Controller({ path: "reviews", version: "1" })
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly mediaService: MediaService
  ) {}

  @Public()
  @OptionalAuth()
  @Get("")
  @ApiOperation({ summary: "List reviews (public approved or admin moderation list)" })
  findAll(@Query() query: ReviewQueryDto, @CurrentUser() user?: JwtPayload) {
    const isAdmin = user?.audience === AuthAudience.Admin;
    return this.reviewsService.findAll(query, isAdmin);
  }

  @Public()
  @Post("")
  @ApiOperation({ summary: "Submit product review" })
  create(@Body() dto: CreateReviewDto, @CurrentUserId() userId?: string) {
    return this.reviewsService.create(dto, userId);
  }

  @CustomerOnly()
  @ApiBearerAuth("access-token")
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post("upload")
  @UseInterceptors(FileInterceptor("file"))
  @ApiConsumes("multipart/form-data")
  @ApiOperation({ summary: "Upload review image (authenticated customers, max 5MB)" })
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
  async uploadReviewImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|webp|avif)$/i }),
        ],
      })
    )
    file: Express.Multer.File
  ) {
    return this.mediaService.uploadImage(file);
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Patch(":id/status")
  @ApiOperation({ summary: "Moderate review (admin)" })
  updateStatus(@Param("id") id: string, @Body() dto: UpdateReviewStatusDto) {
    return this.reviewsService.updateStatus(id, dto);
  }

  @AdminOnly()
  @Roles(UserRole.SuperAdmin, UserRole.Admin)
  @ApiBearerAuth()
  @Delete(":id")
  @ApiOperation({ summary: "Delete review (admin)" })
  remove(@Param("id") id: string) {
    return this.reviewsService.remove(id);
  }
}
