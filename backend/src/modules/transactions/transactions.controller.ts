import {
  Controller,
  Get,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { User, UserRole } from "../users/user.model";
import { FilterTransactionDto } from "./dto/filter-transaction.dto";
import { TransactionsService } from "./transactions.service";

@Controller("transactions")
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post("upload")
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor("file"))
  async uploadSpreadsheet(@UploadedFile() file: Express.Multer.File) {
    return this.transactionsService.uploadSpreadsheet(file.buffer);
  }

  @Get("report")
  @Roles(UserRole.ADMIN)
  async getReport(@Query() filters: FilterTransactionDto) {
    return this.transactionsService.findAll(filters);
  }

  @Get("statement")
  async getStatement(
    @CurrentUser() user: User,
    @Query() filters: FilterTransactionDto,
  ) {
    return this.transactionsService.findByUser(user.id, filters);
  }

  @Get("wallet")
  async getWallet(@CurrentUser() user: User) {
    return this.transactionsService.getWallet(user.id);
  }
}
