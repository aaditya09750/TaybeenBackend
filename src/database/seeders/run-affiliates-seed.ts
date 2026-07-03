import { config } from "dotenv";
import mongoose from "mongoose";
import { AffiliateStatus, CouponStatus } from "../../common/enums";
import { Affiliate, AffiliateSchema } from "../../modules/affiliates/schemas/affiliate.schema";
import {
  Coupon,
  CouponSchema,
  CouponDiscountType,
} from "../../modules/coupons/schemas/coupon.schema";
import { Order, OrderSchema } from "../../modules/orders/schemas/order.schema";

config();

// Helper to calculate previous calendar week dates relative to today
const getPreviousCalendarWeekDays = () => {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 is Sunday, 6 is Saturday

  // Previous week's Sunday
  const prevSunday = new Date(today);
  prevSunday.setDate(today.getDate() - dayOfWeek - 7);

  // Previous week's Saturday
  const prevSaturday = new Date(today);
  prevSaturday.setDate(today.getDate() - dayOfWeek - 1);

  // Generate intermediate dates
  const dates: Date[] = [];
  const start = new Date(prevSunday);
  while (start <= prevSaturday) {
    dates.push(new Date(start));
    start.setDate(start.getDate() + 1);
  }
  return { prevSunday, prevSaturday, dates };
};

async function run(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME ?? "taybeen";

  if (!uri) {
    throw new Error("MONGODB_URI is required to run seeders");
  }

  await mongoose.connect(uri, { dbName });
  console.log("Connected to MongoDB database:", dbName);

  const AffiliateModel =
    mongoose.models[Affiliate.name] || mongoose.model(Affiliate.name, AffiliateSchema);
  const CouponModel = mongoose.models[Coupon.name] || mongoose.model(Coupon.name, CouponSchema);
  const OrderModel = mongoose.models[Order.name] || mongoose.model(Order.name, OrderSchema);

  // 1. Clear existing affiliate and coupon records to keep database clean
  await AffiliateModel.deleteMany({});
  await CouponModel.deleteMany({ affiliateId: { $exists: true } });

  // Clear any orders matching seeded coupon codes to start fresh
  const seededCouponCodes = ["MARYAM10", "MUSTAKIM15", "TEST1", "M15", "TEST128", "EXPIRED10"];
  await OrderModel.deleteMany({ couponCode: { $in: seededCouponCodes } });

  console.log("Cleared existing affiliate, coupon, and related orders records.");

  // 2. Create Affiliate Partners
  const affiliatesData = [
    {
      name: "Maryam Ali",
      email: "maryamali@gmail.com",
      phone: "1234567890",
      city: "Pune",
      occupation: "Nutritionist",
      status: AffiliateStatus.Approved,
      couponCode: "MARYAM10",
      couponStatus: CouponStatus.Active,
      discountOffered: "10%",
      refLink: "MARYAM10",
      commissionRate: 10,
      requestedDate: new Date("2026-05-02T10:00:00Z"),
      joinedDate: new Date("2026-05-02T12:00:00Z"),
    },
    {
      name: "Mohammad Mustakim",
      email: "qasmi.mustakim@gmail.com",
      phone: "+919891757305",
      city: "Delhi",
      occupation: "Dietitian",
      status: AffiliateStatus.Approved,
      couponCode: "MUSTAKIM15",
      couponStatus: CouponStatus.Active,
      discountOffered: "15%",
      refLink: "MUSTAKIM15",
      commissionRate: 15,
      requestedDate: new Date("2026-06-28T11:04:00Z"),
      joinedDate: new Date("2026-06-28T12:00:00Z"),
    },
    {
      name: "Test New",
      email: "absolutetravelguide@gmail.com",
      phone: "+914545454545",
      city: "Mumbai",
      occupation: "Blogger",
      status: AffiliateStatus.Approved,
      couponCode: "TEST1",
      couponStatus: CouponStatus.Active,
      discountOffered: "₹50 off",
      refLink: "TEST1",
      commissionRate: 10,
      requestedDate: new Date("2026-06-27T12:59:00Z"),
      joinedDate: new Date("2026-06-27T14:00:00Z"),
    },
    {
      name: "Maryam Khairdi",
      email: "maryamkhairdi0@gmail.com",
      phone: "+919867005123",
      city: "Bangalore",
      occupation: "Fitness Coach",
      status: AffiliateStatus.Approved,
      couponCode: "M15",
      couponStatus: CouponStatus.Active,
      discountOffered: "15%",
      refLink: "M15",
      commissionRate: 10,
      requestedDate: new Date("2026-06-24T16:36:00Z"),
      joinedDate: new Date("2026-06-24T18:00:00Z"),
    },
    {
      name: "Taybeen Development",
      email: "taybeendevelopment@gmail.com",
      phone: "+918433509521",
      city: "Dubai",
      occupation: "Engineer",
      status: AffiliateStatus.Approved,
      couponCode: "TEST128",
      couponStatus: CouponStatus.Active,
      discountOffered: "₹100 off",
      refLink: "TEST128",
      commissionRate: 10,
      requestedDate: new Date("2026-06-24T01:13:00Z"),
      joinedDate: new Date("2026-06-24T02:00:00Z"),
    },
    {
      name: "Pending Candidate",
      email: "pending@gmail.com",
      phone: "9876543210",
      city: "Kolkata",
      occupation: "Doctor",
      status: AffiliateStatus.Pending,
      couponCode: "Not generated",
      couponStatus: CouponStatus.None,
      requestedDate: new Date(),
    },
    {
      name: "Expired Candidate",
      email: "expired@gmail.com",
      phone: "9998887770",
      city: "Chennai",
      occupation: "Chef",
      status: AffiliateStatus.Expired,
      couponCode: "Not generated",
      couponStatus: CouponStatus.Expired,
      expiredCouponCode: "EXPIRED10",
      expiredCouponDiscount: "10%",
      expiredCouponExpiryDate: new Date("2026-06-01T12:00:00Z"),
      requestedDate: new Date("2026-04-15T12:00:00Z"),
      joinedDate: new Date("2026-04-15T14:00:00Z"),
    },
  ];

  const affiliates = await AffiliateModel.create(affiliatesData);
  console.log(`Seeded ${affiliates.length} Affiliate Partners.`);

  // 3. Create Coupons associated with approved affiliates
  const couponsData = [];
  for (const aff of affiliates) {
    if (aff.status === AffiliateStatus.Approved && aff.couponCode !== "Not generated") {
      const isFixed = aff.discountOffered?.includes("₹");
      const val = parseInt(aff.discountOffered?.replace(/[^0-9]/g, "") || "10");

      couponsData.push({
        code: aff.couponCode,
        discountType: isFixed ? CouponDiscountType.Fixed : CouponDiscountType.Percent,
        discountValue: val,
        isActive: true,
        affiliateId: aff._id.toString(),
        usageCount: 0,
        minOrderAmount: 0,
      });
    }
  }

  const coupons = await CouponModel.create(couponsData);
  console.log(`Seeded ${coupons.length} Active Coupon Documents.`);

  // 4. Seed Orders containing coupon codes
  // We want to seed:
  // - 43 orders for MARYAM10 in the previous calendar week to test the user's specific screenshot: "Orders from 03-09 May 2026: 43. total sales: 28,400. 39 pending, 4 paid."
  // - A few orders for other active codes spread inside and outside the previous calendar week.
  const { prevSunday, prevSaturday, dates } = getPreviousCalendarWeekDays();
  const ordersData = [];

  // Generate 43 orders for MARYAM10 inside the previous calendar week
  // Total sales target is ~₹28,400. Average amount = ~₹660.
  // 39 should be Pending, 4 should be Paid.
  const customerNames = [
    "Riya Shah",
    "Umar Khan",
    "Aisha Patel",
    "Karan Sharma",
    "Sneha Rao",
    "Rahul Verma",
  ];
  const customerEmails = [
    "riya@gmail.com",
    "umar@gmail.com",
    "aisha@gmail.com",
    "karan@gmail.com",
    "sneha@gmail.com",
    "rahul@gmail.com",
  ];

  for (let i = 0; i < 43; i++) {
    const isPaid = i < 4; // First 4 are Paid, remaining 39 are Pending
    // Distribute dates evenly across the previous week's dates
    const dateIdx = i % dates.length;
    const orderDate = new Date(dates[dateIdx]);
    orderDate.setHours(10 + (i % 8), 15 + ((i * 7) % 45), 0, 0);

    const amount = 500 + ((i * 35) % 300); // Vary between ₹500 and ₹800
    const hexId = `ORD-10${231 + i}`;

    ordersData.push({
      hexId,
      customerName: customerNames[i % customerNames.length],
      customerEmail: customerEmails[i % customerEmails.length],
      customerPhone: `+91 98765 432${i % 10}`,
      status: "Completed",
      paymentMethod: "Razorpay",
      paymentStatus: "Captured",
      items: [
        {
          productId: "dummy-prod-id",
          name: "Ajwa Dates Premium",
          quantity: 1,
          price: amount,
          image: "/Home_Hero1.webp",
          weight: "500g",
        },
      ],
      itemsCount: 1,
      total: amount,
      subtotal: amount,
      shipping: 0,
      tax: 0,
      discount: 0,
      couponCode: "MARYAM10",
      commissionStatus: isPaid ? "Paid" : "Pending",
      createdAt: orderDate,
      updatedAt: orderDate,
      shippingAddress: {
        firstName: "Test",
        lastName: "Customer",
        street: "123 Main Street",
        city: "Pune",
        state: "Maharashtra",
        postalCode: "411001",
        country: "India",
        phone: "+91 98765 43210",
      },
    });
  }

  // Seed 1 order for TEST1
  ordersData.push({
    hexId: "ORD-10901",
    customerName: "Riya Shah",
    customerEmail: "riya@gmail.com",
    customerPhone: "+91 98765 43200",
    status: "Completed",
    paymentMethod: "UPI",
    paymentStatus: "Captured",
    items: [
      {
        productId: "dummy-prod-id",
        name: "Kalmi Dates",
        quantity: 1,
        price: 1140.5,
        image: "/Kalmi Dates.webp",
        weight: "1kg",
      },
    ],
    itemsCount: 1,
    total: 1140.5,
    subtotal: 1140.5,
    shipping: 0,
    tax: 0,
    discount: 50,
    couponCode: "TEST1",
    commissionStatus: "Pending",
    createdAt: new Date(),
    updatedAt: new Date(),
    shippingAddress: {
      firstName: "Riya",
      lastName: "Shah",
      street: "Flat 402, Garden Towers",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400001",
      country: "India",
      phone: "+91 98765 43200",
    },
  });

  // Seed 3 orders for TEST128 (outside the date filter - 2 weeks ago)
  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(today.getDate() - 15);
  for (let i = 0; i < 3; i++) {
    ordersData.push({
      hexId: `ORD-1080${i}`,
      customerName: "Sneha Rao",
      customerEmail: "sneha@gmail.com",
      customerPhone: "+91 88888 77777",
      status: "Completed",
      paymentMethod: "Cash on Delivery",
      paymentStatus: "Pending",
      items: [
        {
          productId: "dummy-prod-id",
          name: "Sukkary Dates",
          quantity: 2,
          price: 760,
          image: "/Sukkary dates.webp",
          weight: "500g",
        },
      ],
      itemsCount: 2,
      total: 1520,
      subtotal: 1520,
      shipping: 0,
      tax: 0,
      discount: 100,
      couponCode: "TEST128",
      commissionStatus: "Pending",
      createdAt: twoWeeksAgo,
      updatedAt: twoWeeksAgo,
      shippingAddress: {
        firstName: "Sneha",
        lastName: "Rao",
        street: "Koramangala 3rd Block",
        city: "Bangalore",
        state: "Karnataka",
        postalCode: "560034",
        country: "India",
        phone: "+91 88888 77777",
      },
    });
  }

  const orders = await OrderModel.create(ordersData);
  console.log(`Seeded ${orders.length} Order Records (matching calendar filters).`);

  // 5. Update affiliates' salesAmount / ordersCount / totalCommission metrics static caches
  // for backwards compatibility or display
  for (const aff of affiliates) {
    const codes = [aff.couponCode, aff.expiredCouponCode].filter(
      (c) => c && c !== "Not generated" && c !== "-"
    );
    const affOrders = orders.filter((o) => codes.includes(o.couponCode || ""));

    if (affOrders.length > 0) {
      const salesAmount = affOrders.reduce((sum, o) => sum + o.total, 0);
      const commissionRate = aff.commissionRate ?? 10;
      const totalCommission = Math.round(salesAmount * (commissionRate / 100) * 100) / 100;

      await AffiliateModel.findByIdAndUpdate(aff._id, {
        salesAmount,
        ordersCount: affOrders.length,
        totalCommission,
      });
    }
  }

  console.log("Updated static counters on Affiliate documents.");

  await mongoose.disconnect();
  console.log("Database affiliate seeding completed successfully!");
}

const today = new Date();
run().catch((error) => {
  console.error("Affiliate seeding failed:", error);
  process.exit(1);
});
