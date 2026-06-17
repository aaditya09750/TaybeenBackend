import * as fs from "fs";
import * as path from "path";
import * as nodemailer from "nodemailer";
import { config } from "dotenv";
config(); // Load environment variables from .env

import {
  getWelcomeTemplate,
  getPasswordResetTemplate,
  getOrderConfirmationTemplate,
  getInvoiceTemplate,
  getOfferTemplate,
  getProductAnnouncementTemplate,
  getAffiliateApprovedTemplate,
  getAffiliateRejectedTemplate,
  getContactUsTemplate,
} from "../src/modules/mail/templates";

const frontendUrl = "http://localhost:3000";
const backendUrl = process.env.APP_URL || "http://localhost:5000";
const targetEmail = "aadigunjal0975@gmail.com";

async function run() {
  const outputDir = path.join(__dirname, "..", "dev-tools", "mail-previews");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log("Generating email templates HTML with backend asset paths...");

  // 1. Welcome template (Refined to Mockup 3 with Gift1.png hero)
  const welcomeHtml = getWelcomeTemplate("Maryam", frontendUrl, backendUrl);
  fs.writeFileSync(path.join(outputDir, "welcome.html"), welcomeHtml);

  // 2. Password reset template
  const passwordResetHtml = getPasswordResetTemplate(
    "Maryam",
    "http://localhost:3000/reset-password?token=mocktoken123",
    frontendUrl,
    backendUrl
  );
  fs.writeFileSync(path.join(outputDir, "password-reset.html"), passwordResetHtml);

  // 3. Order confirmation template
  const orderConfirmationHtml = getOrderConfirmationTemplate(
    "Maryam Ali",
    "ORD-2026-00007",
    699,
    [
      { name: "Premium Ajwa Dates", quantity: 1, price: 499 }
    ],
    frontendUrl,
    backendUrl
  );
  fs.writeFileSync(path.join(outputDir, "order-confirmation.html"), orderConfirmationHtml);

  // 4. Invoice template (Exact mockup matching data)
  const invoiceHtml = getInvoiceTemplate({
    customerName: "Maryam Ali",
    customerEmail: "1234@gmail.com",
    customerPhone: "1234567890",
    orderId: "ORD-2026-00007",
    date: new Date("2026-06-12T12:00:00Z"),
    paymentMethod: "Cash On Delivery",
    shippingAddress: {
      firstName: "Maryam",
      lastName: "Ali",
      street: "Flat 402, Green Valley Apartments",
      city: "Baner, Pune",
      state: "Maharashtra",
      postalCode: "411045",
      country: "India",
      phone: "1234567890"
    },
    items: [
      { name: "Premium Ajwa Dates", quantity: 1, price: 499 }
    ],
    shipping: 100,
    subtotal: 499,
    tax: 100,
    total: 699,
    frontendUrl,
    backendUrl
  });
  fs.writeFileSync(path.join(outputDir, "invoice.html"), invoiceHtml);

  // 5. Offer template
  const offerHtml = getOfferTemplate({
    name: "Maryam",
    offerTitle: "Exclusive Offer Awaits!",
    offerSubtitle: "Enjoy special savings on premium dates and curated gift collections.",
    offerDescription: "Treat yourself to something special.<br/><br/>For a limited time, enjoy 15% OFF on your favorite Taybeen products. From premium dates to beautifully curated gift boxes, now is the perfect time to indulge or share a thoughtful gift with loved ones.",
    validUntil: "1st July",
    ctaLink: `${frontendUrl}/products`,
    frontendUrl,
    backendUrl
  });
  fs.writeFileSync(path.join(outputDir, "offer.html"), offerHtml);

  // 6. Product Announcement template (Mockup 4)
  const productHtml = getProductAnnouncementTemplate({
    name: "Maryam",
    productName: "Stuffed Pistachio Dates",
    productDescription: "Made with premium dates and filled with carefully selected pistachios, this indulgent combination brings together natural sweetness, rich flavor, and satisfying crunch in every bite.<br/><br/>Perfect for gifting, sharing, or enjoying as a wholesome everyday treat.",
    ctaLink: `${frontendUrl}/products/stuffed-pistachio-dates`,
    frontendUrl,
    backendUrl
  });
  fs.writeFileSync(path.join(outputDir, "product-announcement.html"), productHtml);

  // 7. Affiliate Approved template (Mockup 1)
  const affiliateApprovedHtml = getAffiliateApprovedTemplate({
    name: "Maryam",
    couponCode: "MARYAM10",
    frontendUrl,
    backendUrl
  });
  fs.writeFileSync(path.join(outputDir, "affiliate-approved.html"), affiliateApprovedHtml);

  // 8. Affiliate Rejected template (Mockup 2)
  const affiliateRejectedHtml = getAffiliateRejectedTemplate({
    name: "Maryam",
    frontendUrl,
    backendUrl
  });
  fs.writeFileSync(path.join(outputDir, "affiliate-rejected.html"), affiliateRejectedHtml);

  // 9. Contact Us template
  const contactUsHtml = getContactUsTemplate({
    name: "John Doe",
    email: "johndoe@example.com",
    phone: "+919876543210",
    subject: "Inquiry about Bulk Dates Order",
    message: "Hello,\n\nI would like to know if you offer bulk discounts for corporate gifting during Ramadan.\n\nBest regards,\nJohn Doe",
    frontendUrl,
    backendUrl,
  });
  fs.writeFileSync(path.join(outputDir, "contact-us.html"), contactUsHtml);

  console.log("HTML files successfully generated in 'dev-tools/mail-previews/'.");

  // Nodemailer SMTP Setup
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    console.error("Error: SMTP_USER or SMTP_PASS not found in environment variables. Cannot send emails.");
    return;
  }

  console.log(`Setting up SMTP transporter (${host}:${port}, auth: ${user})...`);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const emails = [
    { subject: "Welcome to Taybeen!", html: welcomeHtml, name: "Welcome" },
    { subject: "Reset Your Taybeen Password", html: passwordResetHtml, name: "Password Reset" },
    { subject: "Order Confirmation #ORD-2026-00007", html: orderConfirmationHtml, name: "Order Confirmation" },
    { subject: "Invoice for Order #ORD-2026-00007", html: invoiceHtml, name: "Invoice" },
    { subject: "Exclusive Offer Awaits!", html: offerHtml, name: "Offer" },
    { subject: "Introducing Our Newest Addition", html: productHtml, name: "Product Announcement" },
    { subject: "Affiliate Application Approved!", html: affiliateApprovedHtml, name: "Affiliate Approved" },
    { subject: "Update on Your Affiliate Application", html: affiliateRejectedHtml, name: "Affiliate Rejected" },
    { subject: "New Contact Form Submission: Inquiry about Bulk Dates Order", html: contactUsHtml, name: "Contact Us" },
  ];

  const fromName = process.env.SMTP_FROM_NAME || "Taybeen Support";
  const fromEmail = process.env.SMTP_FROM_EMAIL || "no-reply@taybeen.local";

  console.log(`Sending ${emails.length} emails to ${targetEmail} one by one...`);

  for (const email of emails) {
    try {
      await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: targetEmail,
        subject: email.subject,
        html: email.html,
      });
      console.log(`[Success] Sent email: "${email.name}"`);
    } catch (err: any) {
      console.error(`[Error] Failed to send email "${email.name}":`, err.message || err);
    }
  }

  console.log("All email operations completed.");
}

run().catch((err) => {
  console.error("Test execution failed:", err);
});
