import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { DATABASE_CONFIG_KEY } from "../config/database.config";
import { User, UserSchema } from "../modules/auth/schemas/user.schema";
import { AdminSeederService } from "./seeders/admin-seeder.service";

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>(`${DATABASE_CONFIG_KEY}.uri`),
        dbName: configService.get<string>(`${DATABASE_CONFIG_KEY}.dbName`),
      }),
    }),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  providers: [AdminSeederService],
  exports: [MongooseModule],
})
export class DatabaseModule {}
