import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { AuthAudience, OrderStatus, ReviewStatus } from "../../common/enums";
import { User, UserDocument } from "../auth/schemas/user.schema";
import { Order, OrderDocument } from "../orders/schemas/order.schema";
import { OrderItem } from "../orders/schemas/order-item.schema";
import { Product, ProductDocument } from "../products/schemas/product.schema";
import { Review, ReviewDocument } from "../reviews/schemas/review.schema";

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Review.name) private readonly reviewModel: Model<ReviewDocument>
  ) {}

  async getAnalytics(preset: string) {
    const now = new Date();

    let currentStart: Date;
    let currentEnd: Date;
    let prevStart: Date;
    let prevEnd: Date;
    let periodLabel: string;
    let subtextLabel: string;

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

    if (preset === "Today") {
      currentStart = startOfToday;
      currentEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      prevStart = new Date(startOfToday);
      prevStart.setDate(prevStart.getDate() - 1);
      prevEnd = new Date(currentEnd);
      prevEnd.setDate(prevEnd.getDate() - 1);
      periodLabel = "yesterday";
      subtextLabel = "today";
    } else if (preset === "Weekly") {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      currentStart = new Date(now.getFullYear(), now.getMonth(), diff, 0, 0, 0, 0);
      currentEnd = new Date(currentStart);
      currentEnd.setDate(currentEnd.getDate() + 7);
      currentEnd.setMilliseconds(-1);

      prevStart = new Date(currentStart);
      prevStart.setDate(prevStart.getDate() - 7);
      prevEnd = new Date(currentEnd);
      prevEnd.setDate(prevEnd.getDate() - 7);
      periodLabel = "last week";
      subtextLabel = "this week";
    } else if (preset === "Yearly") {
      currentStart = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      currentEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

      prevStart = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
      prevEnd = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
      periodLabel = "last year";
      subtextLabel = "this year";
    } else {
      // Default: "Monthly"
      currentStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      currentEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

      prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      periodLabel = "last month";
      subtextLabel = "this month";
    }

    // 1. KPI Calculations
    // 1.1 Total Income
    const currentOrders = await this.orderModel.find({
      status: { $ne: OrderStatus.Cancelled },
      createdAt: { $gte: currentStart, $lte: currentEnd },
    });
    const prevOrders = await this.orderModel.find({
      status: { $ne: OrderStatus.Cancelled },
      createdAt: { $gte: prevStart, $lte: prevEnd },
    });

    const productIds = new Set<string>();
    currentOrders.forEach((o: OrderDocument) => {
      o.items?.forEach((item: OrderItem) => {
        if (item.productId && Types.ObjectId.isValid(item.productId.toString())) {
          productIds.add(item.productId.toString());
        }
      });
    });
    prevOrders.forEach((o: OrderDocument) => {
      o.items?.forEach((item: OrderItem) => {
        if (item.productId && Types.ObjectId.isValid(item.productId.toString())) {
          productIds.add(item.productId.toString());
        }
      });
    });

    const profitMap = new Map<string, number>();
    if (productIds.size > 0) {
      const products = await this.productModel.find({
        _id: { $in: Array.from(productIds) },
      });
      products.forEach((p) => {
        profitMap.set(p._id.toString(), p.adminProfit ?? 0);
      });
    }

    const getOrderProfit = (o: OrderDocument) => {
      let profit = 0;
      o.items?.forEach((item: OrderItem) => {
        if (item.productId) {
          const adminProfitP = profitMap.get(item.productId.toString()) ?? 0;
          if (adminProfitP > 0) {
            const itemTotal = (item.price ?? 0) * (item.quantity ?? 0);
            profit += itemTotal * (adminProfitP / (100 + adminProfitP));
          }
        }
      });
      return profit;
    };

    const currentRevenue = currentOrders.reduce((sum, o) => sum + getOrderProfit(o), 0);
    const prevRevenue = prevOrders.reduce((sum, o) => sum + getOrderProfit(o), 0);

    const revDiff = currentRevenue - prevRevenue;
    const revTrendPercent =
      prevRevenue >= 1 ? (revDiff / prevRevenue) * 100 : currentRevenue > 0 ? 100 : 0;

    // 1.2 Customers
    const totalCustomers = await this.userModel.countDocuments({
      audience: AuthAudience.Customer,
    });
    const currentNewCustomers = await this.userModel.countDocuments({
      audience: AuthAudience.Customer,
      createdAt: { $gte: currentStart, $lte: currentEnd },
    });
    const prevNewCustomers = await this.userModel.countDocuments({
      audience: AuthAudience.Customer,
      createdAt: { $gte: prevStart, $lte: prevEnd },
    });

    const prevTotalCustomers = totalCustomers - currentNewCustomers;
    const custTrendPercent =
      prevTotalCustomers >= 1
        ? (currentNewCustomers / prevTotalCustomers) * 100
        : currentNewCustomers > 0
          ? 100
          : 0;

    // 1.3 Total Orders
    const totalOrdersCount = await this.orderModel.countDocuments({
      createdAt: { $gte: currentStart, $lte: currentEnd },
    });
    const prevOrdersCount = await this.orderModel.countDocuments({
      createdAt: { $gte: prevStart, $lte: prevEnd },
    });
    const orderTrendDiff = totalOrdersCount - prevOrdersCount;
    const orderTrendPercent =
      prevOrdersCount >= 1
        ? (orderTrendDiff / prevOrdersCount) * 100
        : totalOrdersCount > 0
          ? 100
          : 0;

    // 1.4 Products Listed
    const totalProductsCount = await this.productModel.countDocuments({ isActive: true });
    const lowStockCount = await this.productModel.countDocuments({
      isActive: true,
      $expr: { $lte: ["$stock", "$lowStockThreshold"] },
    });

    // 2. Chart Data Generation
    let chartData: { month: string; amount: number }[] = [];

    if (preset === "Today") {
      const labels = [
        "12 AM",
        "2 AM",
        "4 AM",
        "6 AM",
        "8 AM",
        "10 AM",
        "12 PM",
        "2 PM",
        "4 PM",
        "6 PM",
        "8 PM",
        "10 PM",
      ];
      chartData = labels.map((label, index) => {
        const startHour = index * 2;
        const endHour = startHour + 2;
        const amount = currentOrders
          .filter((o) => {
            const h = o.createdAt.getHours();
            return h >= startHour && h < endHour;
          })
          .reduce((sum, o) => sum + getOrderProfit(o), 0);
        return { month: label, amount: Math.round(amount * 100) / 100 };
      });
    } else if (preset === "Weekly") {
      const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      chartData = labels.map((label, index) => {
        const targetDay = index === 6 ? 0 : index + 1;
        const amount = currentOrders
          .filter((o) => o.createdAt.getDay() === targetDay)
          .reduce((sum, o) => sum + getOrderProfit(o), 0);
        return { month: label, amount: Math.round(amount * 100) / 100 };
      });
    } else if (preset === "Yearly") {
      const labels = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      chartData = labels.map((label, index) => {
        const amount = currentOrders
          .filter((o) => o.createdAt.getMonth() === index)
          .reduce((sum, o) => sum + getOrderProfit(o), 0);
        return { month: label, amount: Math.round(amount * 100) / 100 };
      });
    } else {
      // Default: "Monthly"
      const labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
      chartData = labels.map((label, index) => {
        const startDay = index * 7 + 1;
        const endDay = index === 3 ? 31 : (index + 1) * 7;
        const amount = currentOrders
          .filter((o) => {
            const d = o.createdAt.getDate();
            return d >= startDay && d <= endDay;
          })
          .reduce((sum, o) => sum + getOrderProfit(o), 0);
        return { month: label, amount: Math.round(amount * 100) / 100 };
      });
    }

    // 3. Best Sellers Aggregation
    const bestSellersAgg = await this.orderModel.aggregate([
      {
        $match: {
          status: { $ne: OrderStatus.Cancelled },
          createdAt: { $gte: currentStart, $lte: currentEnd },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          name: { $first: "$items.name" },
          soldUnits: { $sum: "$items.quantity" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          image: { $first: "$items.image" },
        },
      },
      { $sort: { soldUnits: -1 } },
      { $limit: 4 },
    ]);

    const bestSellerProductIds = bestSellersAgg
      .map((item) => item._id)
      .filter((id) => id && Types.ObjectId.isValid(id.toString()));
    const productsInfo = await this.productModel.find({ _id: { $in: bestSellerProductIds } });
    const stockMap = new Map<string, number>();
    productsInfo.forEach((p) => {
      stockMap.set(p._id.toString(), p.stock ?? 0);
    });

    const maxSold = bestSellersAgg[0]?.soldUnits ?? 1;
    const bestSellersList = bestSellersAgg.map((item, index) => {
      const rev = item.revenue ?? 0;
      const formattedRevenue =
        rev >= 100000 ? `₹${(rev / 100000).toFixed(2)}L` : `₹${rev.toLocaleString("en-IN")}`;

      const stock = item._id ? (stockMap.get(item._id.toString()) ?? 0) : 0;
      const totalUnits = (item.soldUnits ?? 0) + stock;

      return {
        rank: index + 1,
        name: item.name || "Unknown Product",
        soldUnits: item.soldUnits,
        totalUnits: totalUnits,
        progressPercent: Math.round((item.soldUnits / maxSold) * 100),
        revenue: formattedRevenue,
        image: item.image || "",
      };
    });

    // 4. Overview Alerts count
    const pendingReviewsCount = await this.reviewModel.countDocuments({
      status: ReviewStatus.Pending,
    });
    const inTransitOrdersCount = await this.orderModel.countDocuments({
      status: OrderStatus.InTransit,
    });
    const pendingOrdersCount = await this.orderModel.countDocuments({
      status: OrderStatus.Pending,
    });

    const alerts = [
      {
        id: "alert-1",
        count: lowStockCount,
        label: "LOW STOCK ITEMS",
        actionText: "Action needed",
        type: "red",
      },
      {
        id: "alert-2",
        count: pendingReviewsCount,
        label: "NEW REVIEWS",
        actionText: "Moderation needed",
        type: "yellow",
      },
      {
        id: "alert-3",
        count: inTransitOrdersCount,
        label: "IN TRANSIT",
        actionText: "Out for delivery",
        type: "green",
      },
      {
        id: "alert-4",
        count: pendingOrdersCount,
        label: "PENDING",
        actionText: "Action needed",
        type: "yellow",
      },
    ];

    // Format KPIs
    const formatCurrency = (val: number) => {
      return `₹${val.toLocaleString("en-IN")}`;
    };

    const kpis = [
      {
        id: "kpi-1",
        title: "Total Income",
        value: formatCurrency(Math.round(currentRevenue)),
        trend: `${revTrendPercent > 0 ? "+" : ""}${revTrendPercent.toFixed(1)}%`,
        trendDirection: revTrendPercent > 0 ? "up" : revTrendPercent < 0 ? "down" : "neutral",
        subtext: `vs ${formatCurrency(Math.round(prevRevenue))} ${periodLabel}`,
        iconType: "income",
      },
      {
        id: "kpi-2",
        title: "Customers",
        value: String(totalCustomers),
        trend: `${custTrendPercent > 0 ? "+" : ""}${custTrendPercent.toFixed(1)}%`,
        trendDirection: custTrendPercent > 0 ? "up" : "neutral",
        subtext: `+${currentNewCustomers} new ${subtextLabel}`,
        iconType: "customers",
      },
      {
        id: "kpi-3",
        title: "Total Orders",
        value: String(totalOrdersCount),
        trend: `${orderTrendPercent > 0 ? "+" : ""}${orderTrendPercent.toFixed(1)}%`,
        trendDirection: orderTrendPercent > 0 ? "up" : orderTrendPercent < 0 ? "down" : "neutral",
        subtext: `${totalOrdersCount} orders ${subtextLabel}`,
        iconType: "orders",
      },
      {
        id: "kpi-4",
        title: "Products Listed",
        value: String(totalProductsCount),
        trend: lowStockCount > 0 ? "Alert" : "Stable",
        trendDirection: "status",
        subtext: `${lowStockCount} low stock alerts`,
        iconType: "products",
      },
    ];

    return {
      kpis,
      chartData,
      bestSellersList,
      alerts,
    };
  }
}
