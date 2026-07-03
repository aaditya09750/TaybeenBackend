import { Connection } from "mongoose";

export const databaseProviders = [
  {
    provide: "DATABASE_CONNECTION",
    useFactory: (connection: Connection) => connection,
    inject: ["DatabaseConnection"],
  },
];
