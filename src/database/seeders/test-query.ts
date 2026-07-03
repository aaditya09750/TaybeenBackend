import { config } from "dotenv";
import mongoose from "mongoose";
import { Order, OrderSchema } from "../../modules/orders/schemas/order.schema";
import { User, UserSchema } from "../../modules/auth/schemas/user.schema";

config();

async function run() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME ?? "taybeen";

  if (!uri) {
    throw new Error("MONGODB_URI is required");
  }

  await mongoose.connect(uri, { dbName });
  console.log("--- DB Connection Successful ---");

  const OrderModel = mongoose.models[Order.name] || mongoose.model(Order.name, OrderSchema);
  const UserModel = mongoose.models[User.name] || mongoose.model(User.name, UserSchema);

  const orders = await OrderModel.find({}).lean();
  console.log(`\nTOTAL ORDERS IN DB: ${orders.length}`);
  for (const o of orders) {
    const userIdType = typeof o.userId;
    const isObjectId = o.userId instanceof mongoose.Types.ObjectId;
    console.log(`- Order hexId: ${o.hexId}`);
    console.log(`  _id: ${o._id}`);
    console.log(`  userId (val): ${o.userId}`);
    console.log(`  userId type: ${userIdType}, isObjectId: ${isObjectId}`);

    // Test querying by string
    const byString = await OrderModel.find({ userId: String(o.userId) });
    console.log(`  Match by string: ${byString.length} orders found`);

    // Test querying by ObjectId
    try {
      const byObjectId = await OrderModel.find({
        userId: new mongoose.Types.ObjectId(String(o.userId)),
      });
      console.log(`  Match by ObjectId: ${byObjectId.length} orders found`);
    } catch (e) {
      const err = e as Error;
      console.log(`  Match by ObjectId failed: ${err.message}`);
    }
  }

  const users = await UserModel.find({ audience: "customer" }).lean();
  console.log(`\nTOTAL CUSTOMERS IN DB: ${users.length}`);
  users.forEach((u) => {
    console.log(`- Customer email: ${u.email}, ID: ${u._id}, name: ${u.name}`);
  });

  await mongoose.disconnect();
}

run().catch(console.error);
