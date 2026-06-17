const fs = require("fs");
const path = require("path");

const modules = [
  {
    name: "users",
    path: "users",
    tag: "Users",
    routes: [
      ["GET", "", "findAll", "List customers (admin)"],
      ["GET", ":id", "findOne", "Get customer by ID (admin)"],
      ["PUT", "profile", "updateProfile", "Update customer profile"],
      ["PUT", "billing", "updateBilling", "Update billing/shipping address"],
    ],
  },
  {
    name: "admins",
    path: "admins",
    tag: "Admins",
    routes: [
      ["GET", "", "findAll", "List admin users"],
      ["GET", "me", "getProfile", "Get current admin profile"],
    ],
  },
  {
    name: "products",
    path: "products",
    tag: "Products",
    routes: [
      ["GET", "", "findAll", "List products (public/admin)"],
      ["GET", ":id", "findOne", "Get product by ID"],
      ["POST", "", "create", "Create product (admin)"],
      ["PUT", ":id", "update", "Update product (admin)"],
      ["DELETE", ":id", "remove", "Delete product (admin)"],
      ["PATCH", ":id/stock", "updateStock", "Update product stock (admin)"],
    ],
  },
  {
    name: "categories",
    path: "categories",
    tag: "Categories",
    routes: [
      ["GET", "", "findAll", "List categories"],
      ["POST", "", "create", "Create category (admin)"],
      ["PUT", ":id", "update", "Update category (admin)"],
      ["DELETE", ":id", "remove", "Delete category (admin)"],
    ],
  },
  {
    name: "orders",
    path: "orders",
    tag: "Orders",
    routes: [
      ["GET", "", "findAll", "List orders"],
      ["GET", ":id", "findOne", "Get order by ID"],
      ["POST", "", "create", "Create order (checkout)"],
      ["PATCH", ":id/status", "updateStatus", "Update order status (admin)"],
    ],
  },
  {
    name: "payments",
    path: "payments",
    tag: "Payments",
    routes: [
      ["POST", "orders", "createPaymentOrder", "Create Razorpay order"],
      ["POST", "verify", "verifyPayment", "Verify payment signature"],
      ["POST", "webhook", "handleWebhook", "Razorpay webhook handler"],
    ],
  },
  {
    name: "coupons",
    path: "coupons",
    tag: "Coupons",
    routes: [
      ["GET", "", "findAll", "List coupons (admin)"],
      ["POST", "validate", "validate", "Validate coupon code"],
      ["POST", "", "create", "Create coupon (admin)"],
      ["DELETE", ":id", "remove", "Delete coupon (admin)"],
    ],
  },
  {
    name: "reviews",
    path: "reviews",
    tag: "Reviews",
    routes: [
      ["GET", "", "findAll", "List reviews"],
      ["POST", "", "create", "Submit review (customer)"],
      ["PATCH", ":id/status", "updateStatus", "Moderate review (admin)"],
    ],
  },
  {
    name: "affiliates",
    path: "affiliates",
    tag: "Affiliates",
    routes: [
      ["GET", "", "findAll", "List affiliates (admin)"],
      ["POST", "apply", "apply", "Apply for affiliate (customer)"],
      ["GET", "my-dashboard", "getDashboard", "Affiliate dashboard (customer)"],
      ["POST", ":id/coupon", "generateCoupon", "Generate affiliate coupon (admin)"],
      ["PATCH", ":id/status", "updateStatus", "Update affiliate status (admin)"],
      ["DELETE", ":id/coupon", "removeCoupon", "Remove affiliate coupon (admin)"],
    ],
  },
  {
    name: "customization",
    path: "customization",
    tag: "Customization",
    routes: [
      ["GET", "", "findAll", "Get customization settings (public)"],
      ["PUT", ":section", "updateSection", "Update customization section (admin)"],
    ],
  },
  {
    name: "notifications",
    path: "notifications",
    tag: "Notifications",
    routes: [
      ["GET", "", "findAll", "List notifications (admin)"],
      ["PATCH", ":id/read", "markAsRead", "Mark notification as read (admin)"],
    ],
  },
];

const names = {
  users: "Users",
  admins: "Admins",
  products: "Products",
  categories: "Categories",
  orders: "Orders",
  payments: "Payments",
  coupons: "Coupons",
  reviews: "Reviews",
  affiliates: "Affiliates",
  customization: "Customization",
  notifications: "Notifications",
};

const bodyMethods = new Set([
  "create",
  "update",
  "updateProfile",
  "updateBilling",
  "updateStatus",
  "validate",
  "apply",
  "createPaymentOrder",
  "verifyPayment",
  "handleWebhook",
  "updateSection",
  "markAsRead",
  "updateStock",
  "generateCoupon",
]);

const publicModules = new Set(["products", "categories", "customization", "reviews", "payments"]);

const base = path.join(__dirname, "..", "src", "modules");

for (const mod of modules) {
  const dir = path.join(base, mod.name);
  fs.mkdirSync(path.join(dir, "dto"), { recursive: true });
  fs.mkdirSync(path.join(dir, "schemas"), { recursive: true });

  const Class = names[mod.name];
  const serviceFile = `${mod.name}.service.ts`;
  const controllerFile = `${mod.name}.controller.ts`;
  const moduleFile = `${mod.name}.module.ts`;

  const serviceMethods = mod.routes
    .map(([_, route, fn, summary]) => {
      const params = route.includes(":id")
        ? "_id: string"
        : route.includes(":section")
          ? "_section: string"
          : "";
      return `  ${fn}(${params ? `${params}, ` : ""}_payload?: unknown) {
    return formatMessageResponse("${Class} — ${summary} (placeholder)");
  }`;
    })
    .join("\n\n");

  const methodImportMap = {
    GET: "Get",
    POST: "Post",
    PUT: "Put",
    PATCH: "Patch",
    DELETE: "Delete",
  };
  const httpImports = [...new Set(mod.routes.map((r) => methodImportMap[r[0]]))].join(", ");
  const needsParam = mod.routes.some((r) => r[1].includes(":"));
  const needsBody = mod.routes.some((r) => bodyMethods.has(r[2]));
  const needsPublic = publicModules.has(mod.name);

  const controllerMethods = mod.routes
    .map(([method, route, fn, summary]) => {
      const routeDec =
        method === "GET"
          ? `@Get("${route}")`
          : method === "POST"
            ? `@Post("${route}")`
            : method === "PUT"
              ? `@Put("${route}")`
              : method === "PATCH"
                ? `@Patch("${route}")`
                : `@Delete("${route}")`;

      const isPublic =
        mod.name === "payments" ||
        (needsPublic && (route === "" || route === ":id" || route === "validate"));
      const publicDec = isPublic ? "  @Public()\n" : "";

      let paramList = [];
      if (route.includes(":id")) paramList.push('@Param("id") id: string');
      if (route.includes(":section")) paramList.push('@Param("section") section: string');
      if (bodyMethods.has(fn)) paramList.push("@Body() _body: Record<string, unknown>");

      const callArgs = [];
      if (route.includes(":id")) callArgs.push("id");
      if (route.includes(":section")) callArgs.push("section");
      if (bodyMethods.has(fn)) callArgs.push("_body");

      return `${publicDec}  ${routeDec}
  @ApiOperation({ summary: "${summary} (placeholder)" })
  ${fn}(${paramList.join(", ")}) {
    return this.${mod.name}Service.${fn}(${callArgs.join(", ")});
  }`;
    })
    .join("\n\n");

  fs.writeFileSync(
    path.join(dir, serviceFile),
    `import { Injectable } from "@nestjs/common";
import { formatMessageResponse } from "../../common/utils/response.util";

@Injectable()
export class ${Class}Service {
${serviceMethods}
}
`
  );

  fs.writeFileSync(
    path.join(dir, controllerFile),
    `${needsPublic ? 'import { Public } from "../../common/decorators";\n' : ""}import { ${httpImports}, Controller${needsParam ? ", Param" : ""}${needsBody ? ", Body" : ""} } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { ${Class}Service } from "./${serviceFile.replace(".ts", "")}";

@ApiTags("${mod.tag}")
@Controller({ path: "${mod.path}", version: "1" })
export class ${Class}Controller {
  constructor(private readonly ${mod.name}Service: ${Class}Service) {}

${controllerMethods}
}
`
  );

  fs.writeFileSync(
    path.join(dir, moduleFile),
    `import { Module } from "@nestjs/common";
import { ${Class}Controller } from "./${controllerFile.replace(".ts", "")}";
import { ${Class}Service } from "./${serviceFile.replace(".ts", "")}";

@Module({
  controllers: [${Class}Controller],
  providers: [${Class}Service],
  exports: [${Class}Service],
})
export class ${Class}Module {}
`
  );

  fs.writeFileSync(path.join(dir, "dto", "index.ts"), `// ${Class} DTOs — Phase 2\nexport {};\n`);
  fs.writeFileSync(path.join(dir, "schemas", "index.ts"), `// ${Class} schemas — Phase 2\nexport {};\n`);
}

const healthDir = path.join(base, "health");
fs.mkdirSync(healthDir, { recursive: true });

fs.writeFileSync(
  path.join(healthDir, "health.service.ts"),
  `import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { APP_CONFIG_KEY } from "../../config/app.config";

@Injectable()
export class HealthService {
  constructor(private readonly configService: ConfigService) {}

  check() {
    return {
      status: "ok",
      service: this.configService.get<string>(\`\${APP_CONFIG_KEY}.name\`),
      environment: this.configService.get<string>(\`\${APP_CONFIG_KEY}.nodeEnv\`),
      timestamp: new Date().toISOString(),
    };
  }
}
`
);

fs.writeFileSync(
  path.join(healthDir, "health.controller.ts"),
  `import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Public } from "../../common/decorators";
import { HealthService } from "./health.service";

@ApiTags("Health")
@Controller({ path: "health", version: "1" })
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: "Health check" })
  check() {
    return this.healthService.check();
  }
}
`
);

fs.writeFileSync(
  path.join(healthDir, "health.module.ts"),
  `import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";
import { HealthService } from "./health.service";

@Module({
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
`
);

console.log("Generated", modules.length + 1, "modules");
