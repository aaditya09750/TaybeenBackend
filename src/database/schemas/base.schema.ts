import { Schema, SchemaOptions } from "mongoose";

const jsonTransform = (_doc: unknown, ret: Record<string, unknown>) => {
  ret.id = ret._id?.toString();
  delete ret._id;
  delete ret.__v;
  return ret;
};

export const defaultSchemaOptions: SchemaOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    virtuals: true,
    transform: jsonTransform,
  },
  toObject: {
    virtuals: true,
  },
};

export function applyDefaultSchemaOptions(schema: Schema): Schema {
  schema.set("timestamps", true);
  schema.set("versionKey", false);
  schema.set("toJSON", {
    virtuals: true,
    transform: jsonTransform,
  });
  schema.set("toObject", {
    virtuals: true,
  });
  return schema;
}

export interface BaseDocument {
  createdAt: Date;
  updatedAt: Date;
}
