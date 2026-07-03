import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { applyDefaultSchemaOptions, BaseDocument } from "../../../database/schemas/base.schema";
import { Address, AddressSchema } from "../../../shared/schemas/address.schema";
import { AuthAudience, CustomerRole, UserRole } from "../../../common/enums";

export type UserDocument = HydratedDocument<User>;

@Schema({ collection: "users" })
export class User implements BaseDocument {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop()
  phone?: string;

  @Prop()
  avatarUrl?: string;

  @Prop({ select: false })
  passwordHash?: string;

  @Prop({ type: String, enum: [...Object.values(UserRole), ...Object.values(CustomerRole)] })
  role: UserRole | CustomerRole;

  @Prop({ type: String, enum: AuthAudience, required: true })
  audience: AuthAudience;

  @Prop()
  googleId?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ select: false })
  refreshTokenHash?: string;

  @Prop({ select: false })
  passwordResetToken?: string;

  @Prop({ select: false })
  passwordResetExpires?: Date;

  @Prop({ type: AddressSchema })
  billingAddress?: Address;

  @Prop({ type: AddressSchema })
  shippingAddress?: Address;

  @Prop({ default: 0, min: 0 })
  ordersCount: number;

  @Prop({ default: 0, min: 0 })
  totalSpent: number;

  @Prop()
  segment?: string;

  createdAt: Date;
  updatedAt: Date;
}

export const UserSchema = applyDefaultSchemaOptions(SchemaFactory.createForClass(User));

UserSchema.index({ email: 1, audience: 1 }, { unique: true });
