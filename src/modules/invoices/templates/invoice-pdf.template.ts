import PDFDocument from "pdfkit";
import { Buffer } from "buffer";
import * as path from "path";

interface InvoiceAddress {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  email?: string;
  phone?: string;
}

interface InvoiceItem {
  name: string;
  price: number;
  quantity: number;
}

interface InvoiceOrder {
  _id: { toString: () => string } | string;
  hexId?: string;
  createdAt: Date | string;
  billingAddress?: InvoiceAddress;
  shippingAddress?: InvoiceAddress;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  subtotal: number;
  shipping?: number;
  tax?: number;
  discount?: number;
  total: number;
  items?: InvoiceItem[];
}

function formatCurrency(amount: number): string {
  return `Rs. ${amount.toFixed(2)}`;
}

export function generateInvoicePdf(order: InvoiceOrder): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 40 });
      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err: Error) => reject(err));

      // Brand Palette
      const primaryColor = "#4A5E28"; // Olive Green
      const secondaryColor = "#5A3E2B"; // Brown text
      const mutedColor = "#8D7F75"; // Muted brown/gray
      const tableHeaderBg = "#FDF2D6"; // Light cream/gold
      const borderColor = "#EAE4D8"; // Thin border line

      // Center Brand Logo
      try {
        const logoPath = path.join(process.cwd(), "public/TaybeenLogo.png");
        doc.image(logoPath, 227, 40, { width: 140 });
        doc.moveDown(4.5);
      } catch (e) {
        doc
          .font("Times-Bold")
          .fontSize(24)
          .fillColor(primaryColor)
          .text("TAYBEEN", { align: "center" });
        doc.moveDown(1);
      }

      // Invoice Heading
      doc
        .font("Helvetica-Bold")
        .fontSize(18)
        .fillColor(primaryColor)
        .text("INVOICE", { align: "center", characterSpacing: 2 });
      doc.moveDown(1.5);

      // Meta Data Row (ID and Date side-by-side)
      const metaY = doc.y;
      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor(secondaryColor)
        .text("Order ID: ", 40, metaY, { continued: true })
        .font("Helvetica")
        .text(order.hexId || order._id.toString());

      const formattedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // Avoid date overlapping by dynamically calculating label and date text widths in Helvetica
      const dateLabel = "Date: ";
      doc.font("Helvetica-Bold").fontSize(10).fillColor(secondaryColor);
      const labelWidth = doc.widthOfString(dateLabel);

      doc.font("Helvetica");
      const dateWidth = doc.widthOfString(formattedDate);

      const totalWidth = labelWidth + dateWidth;
      const startX = 555 - totalWidth; // right align relative to 40pt margin (595 - 40 = 555)

      doc.font("Helvetica-Bold").text(dateLabel, startX, metaY);
      doc.font("Helvetica").text(formattedDate, startX + labelWidth, metaY);

      doc.moveDown(0.8);
      // Divider
      doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor(borderColor).lineWidth(1).stroke();
      doc.moveDown(1.5);

      // Addresses Columns (Bill To & Ship To side-by-side)
      const addressY = doc.y;
      const colWidth = 240;

      // Bill To (Billing Address)
      const billing = order.billingAddress || order.shippingAddress;
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(secondaryColor)
        .text("Bill To:", 40, addressY);
      doc.font("Helvetica").fontSize(10).fillColor(secondaryColor);

      const billName =
        (billing ? `${billing.firstName} ${billing.lastName}` : order.customerName) || "";
      const billEmail = billing?.email || order.customerEmail || "";
      const billPhone = billing?.phone || order.customerPhone;

      doc.text(billName, 40, doc.y + 4, { width: colWidth });
      doc.text(billEmail, 40, doc.y, { width: colWidth });
      if (billPhone) {
        doc.text(billPhone, 40, doc.y, { width: colWidth });
      }

      // Ship To (Shipping Address)
      const shipping = order.shippingAddress;
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(secondaryColor)
        .text("Ship To:", 300, addressY);
      doc.font("Helvetica").fontSize(10).fillColor(secondaryColor);
      if (shipping) {
        doc.text(`${shipping.firstName} ${shipping.lastName}`, 300, doc.y + 4, { width: colWidth });
        doc.text(`${shipping.street}`, 300, doc.y, { width: colWidth });
        doc.text(`${shipping.city}, ${shipping.state}`, 300, doc.y, { width: colWidth });
        doc.text(`${shipping.country} - ${shipping.postalCode}`, 300, doc.y, { width: colWidth });
      } else {
        doc.text("N/A", 300, doc.y + 4, { width: colWidth });
      }

      doc.moveDown(2.2);

      // Payment Details (Method & Status side-by-side)
      const paymentY = doc.y;
      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor(secondaryColor)
        .text("Payment Method: ", 40, paymentY, { continued: true })
        .font("Helvetica")
        .fillColor(primaryColor)
        .text(order.paymentMethod || "N/A");

      const isPaid = order.paymentStatus === "Captured" || order.paymentStatus === "Paid";
      doc
        .font("Helvetica-Bold")
        .fontSize(10)
        .fillColor(secondaryColor)
        .text("Payment Status: ", 300, paymentY, { continued: true })
        .font("Helvetica")
        .fillColor(isPaid ? "#768C3A" : "#F7A503")
        .text(order.paymentStatus || "Pending");

      doc.moveDown(1.5);

      // Render Table Header
      const tableY = doc.y;
      doc.rect(40, tableY, 515, 20).fill(tableHeaderBg);

      doc.fillColor(secondaryColor).font("Helvetica-Bold").fontSize(9);
      doc.text("Item Description", 48, tableY + 5, { width: 230 });
      doc.text("Qty", 298, tableY + 5, { width: 50, align: "center" });
      doc.text("Unit Price", 368, tableY + 5, { width: 80, align: "right" });
      doc.text("Total", 468, tableY + 5, { width: 80, align: "right" });

      // Render Table Rows
      let currentY = tableY + 20;
      doc.font("Helvetica").fontSize(9).fillColor(secondaryColor);

      const itemsList = order.items || [];
      for (const item of itemsList) {
        if (currentY > 720) {
          doc.addPage();
          currentY = 40;
        }

        // Row divider
        doc
          .moveTo(40, currentY + 20)
          .lineTo(555, currentY + 20)
          .strokeColor(borderColor)
          .lineWidth(0.5)
          .stroke();

        const qtyText = `${item.quantity} box`;
        const itemTotal = item.price * item.quantity;

        doc.text(item.name || "Dates", 48, currentY + 6, { width: 230, lineBreak: true });
        doc.text(qtyText, 298, currentY + 6, { width: 50, align: "center" });
        doc.text(formatCurrency(item.price), 368, currentY + 6, { width: 80, align: "right" });
        doc.text(formatCurrency(itemTotal), 468, currentY + 6, { width: 80, align: "right" });

        currentY += 20;
      }

      // Summary section (subtotal, shipping, tax, discounts, total)
      if (currentY > 640) {
        doc.addPage();
        currentY = 40;
      }

      const summaryX = 350;
      const valueX = 468;
      const valueWidth = 80;

      // Subtotal
      doc
        .font("Helvetica")
        .fillColor(mutedColor)
        .text("Subtotal", summaryX, currentY + 15, { width: 100 });
      doc
        .fillColor(secondaryColor)
        .text(formatCurrency(order.subtotal || 0), valueX, currentY + 15, {
          width: valueWidth,
          align: "right",
        });

      // Shipping
      doc
        .font("Helvetica")
        .fillColor(mutedColor)
        .text("Shipping", summaryX, doc.y + 4, { width: 100 });
      const shipCost = order.shipping || 0;
      const shippingText = shipCost === 0 ? "Free" : formatCurrency(shipCost);
      doc
        .fillColor(shipCost === 0 ? primaryColor : secondaryColor)
        .text(shippingText, valueX, doc.y - 10, { width: valueWidth, align: "right" });

      // Tax
      doc
        .font("Helvetica")
        .fillColor(mutedColor)
        .text("Tax", summaryX, doc.y + 4, { width: 100 });
      doc.fillColor(secondaryColor).text(formatCurrency(order.tax || 0), valueX, doc.y - 10, {
        width: valueWidth,
        align: "right",
      });

      // Coupon Discount (if any)
      if (order.discount && order.discount > 0) {
        doc
          .font("Helvetica")
          .fillColor(mutedColor)
          .text("Discount", summaryX, doc.y + 4, { width: 100 });
        doc.fillColor("#768C3A").text(`-${formatCurrency(order.discount)}`, valueX, doc.y - 10, {
          width: valueWidth,
          align: "right",
        });
      }

      // Total separator line
      const totalBorderY = doc.y + 8;
      doc
        .moveTo(summaryX, totalBorderY)
        .lineTo(548, totalBorderY)
        .strokeColor(borderColor)
        .lineWidth(1)
        .stroke();

      // Grand Total
      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(primaryColor)
        .text("Total", summaryX, totalBorderY + 8, { width: 100 });
      doc.fontSize(12).text(formatCurrency(order.total || 0), valueX, totalBorderY + 7, {
        width: valueWidth,
        align: "right",
      });

      // Footer
      const footerY = doc.y + 45;
      doc.moveTo(40, footerY).lineTo(555, footerY).strokeColor(borderColor).lineWidth(0.5).stroke();

      doc
        .font("Helvetica-Oblique")
        .fontSize(9)
        .fillColor(primaryColor)
        .text("Thank you for your business!", 40, footerY + 15, { align: "center" });
      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(mutedColor)
        .text("For any questions, please contact us at contactus@taybeen.com", 40, doc.y + 3, {
          align: "center",
        });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
