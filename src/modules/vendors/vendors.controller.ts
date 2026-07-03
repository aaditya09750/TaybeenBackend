import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags, ApiResponse } from "@nestjs/swagger";
import { AdminOnly, Roles } from "../../common/decorators";
import { UserRole } from "../../common/enums";
import { VendorsService } from "./vendors.service";
import { CreateVendorDto, UpdateVendorDto, AddStockDto } from "./dto";

@ApiTags("Vendors")
@ApiBearerAuth("access-token")
@Controller({ path: "vendors", version: "1" })
@AdminOnly()
@Roles(UserRole.SuperAdmin, UserRole.Admin)
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Get("kpis")
  @ApiOperation({ summary: "Get vendor metrics KPIs (admin only)" })
  getKpis() {
    return this.vendorsService.getKpis();
  }

  @Get()
  @ApiOperation({ summary: "List all active vendors (admin only)" })
  getVendors(
    @Query("search") search?: string,
    @Query("category") category?: string,
    @Query("page") page?: number,
    @Query("limit") limit?: number
  ) {
    return this.vendorsService.getVendors(search, category, page, limit);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get vendor profile details (admin only)" })
  async getVendorById(@Param("id") id: string) {
    const vendor = await this.vendorsService.getVendorById(id);
    const names = await this.vendorsService.resolveProductNames(vendor.suppliedProductIds);
    const vendorObj = vendor.toJSON() as any;
    vendorObj.suppliedProductNames = names;
    return vendorObj;
  }

  @Post()
  @ApiOperation({ summary: "Create a new vendor profile (admin only)" })
  createVendor(@Body() createVendorDto: CreateVendorDto) {
    return this.vendorsService.createVendor(createVendorDto);
  }

  @Put(":id")
  @ApiOperation({ summary: "Update a vendor profile (admin only)" })
  updateVendor(@Param("id") id: string, @Body() updateVendorDto: UpdateVendorDto) {
    return this.vendorsService.updateVendor(id, updateVendorDto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Soft delete a vendor profile (admin only)" })
  deleteVendor(@Param("id") id: string) {
    return this.vendorsService.deleteVendor(id);
  }

  @Get(":id/transactions")
  @ApiOperation({ summary: "Get stock transaction ledger for a vendor (admin only)" })
  getTransactions(
    @Param("id") id: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    return this.vendorsService.getTransactions(id, startDate, endDate);
  }

  @Post(":id/transactions")
  @ApiOperation({ summary: "Log new vendor stock transaction (admin only)" })
  addStockTransaction(@Param("id") id: string, @Body() addStockDto: AddStockDto) {
    return this.vendorsService.addStockTransaction(id, addStockDto);
  }
}
