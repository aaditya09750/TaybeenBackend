import { getBrandHeader } from "./shared/brand-header";
import { getBrandFooter } from "./shared/brand-footer";
import { formatCurrency } from "./shared/utils";

interface InvoiceAddress {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  email?: string;
}

interface InvoiceItem {
  name: string;
  quantity: number;
  price: number;
}

export interface InvoiceTemplateData {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  orderId: string;
  date: Date;
  paymentMethod: string;
  shippingAddress: InvoiceAddress;
  billingAddress?: InvoiceAddress;
  items: InvoiceItem[];
  shipping: number;
  subtotal: number;
  tax: number;
  total: number;
  frontendUrl: string;
  backendUrl?: string;
}

export const getInvoiceTemplate = (data: InvoiceTemplateData): string => {
  const {
    customerName,
    customerEmail,
    customerPhone,
    orderId,
    date,
    paymentMethod,
    shippingAddress,
    billingAddress,
    items,
    shipping,
    subtotal,
    tax,
    total,
    frontendUrl,
    backendUrl = frontendUrl,
  } = data;

  const header = getBrandHeader(
    frontendUrl,
    {
      bgColor: "#FFFFFF",
      title: "INVOICE",
      titleColor: "#4A5E28",
    },
    backendUrl
  );

  const footer = getBrandFooter({ type: "invoice", frontendUrl });

  const formattedDate = new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const billToAddress = billingAddress ?? shippingAddress;

  const itemsRows = items
    .map(
      (item) => `
    <tr>
      <td style="padding: 16px 0; font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; border-bottom: 1px solid rgba(196, 164, 130, 0.2); text-align: left;">
        ${item.name}
      </td>
      <td style="padding: 16px 0; font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; border-bottom: 1px solid rgba(196, 164, 130, 0.2); text-align: center;">
        ${String(item.quantity).padStart(2, "0")} box
      </td>
      <td style="padding: 16px 0; font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; border-bottom: 1px solid rgba(196, 164, 130, 0.2); text-align: right;">
        ${formatCurrency(item.price)}
      </td>
      <td style="padding: 16px 0; font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; border-bottom: 1px solid rgba(196, 164, 130, 0.2); text-align: right; font-weight: 500;">
        ${formatCurrency(item.price * item.quantity)}
      </td>
    </tr>
  `
    )
    .join("");

  return `${header}
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family: 'Poppins', Helvetica, Arial, sans-serif; color: #5A3E2B; line-height: 1.6; text-align: left;">
      <!-- Order ID and Date Header Row -->
      <tr>
        <td style="padding-bottom: 30px;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0">
            <tr>
              <td class="col-stack" width="50%" valign="top" style="font-size: 14px; font-weight: bold; color: #5A3E2B;">
                Order ID: <span style="font-weight: 500;">${orderId}</span>
              </td>
              <td class="col-stack align-right-mobile" width="50%" valign="top" align="right" style="font-size: 14px; font-weight: bold; color: #5A3E2B;">
                Date: <span style="font-weight: 500;">${formattedDate}</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Addresses Row -->
      <tr>
        <td style="padding-bottom: 30px;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0">
            <tr>
              <!-- Bill To Column -->
              <td class="col-stack" width="50%" valign="top" style="font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B;">
                <h3 style="font-size: 15px; font-weight: bold; color: #5A3E2B; margin: 0 0 8px 0;">Bill To:</h3>
                <p style="margin: 0 0 4px 0; color: #5A3E2B;">${billToAddress.firstName} ${billToAddress.lastName}</p>
                <p style="margin: 0 0 4px 0; color: #5A3E2B;">${billToAddress.email || customerEmail}</p>
                <p style="margin: 0; color: #5A3E2B;">${billToAddress.phone || customerPhone || ""}</p>
              </td>
              <td class="col-gap" width="0" style="display: none; height: 0;"></td>
              <!-- Ship To Column -->
              <td class="col-stack" width="50%" valign="top" style="font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; padding-left: 20px;">
                <h3 style="font-size: 15px; font-weight: bold; color: #5A3E2B; margin: 0 0 8px 0;">Ship To:</h3>
                <p style="margin: 0 0 4px 0; color: #5A3E2B;">${shippingAddress.street}</p>
                <p style="margin: 0 0 4px 0; color: #5A3E2B;">${shippingAddress.city}, ${shippingAddress.state}</p>
                <p style="margin: 0; color: #5A3E2B;">${shippingAddress.country} ${shippingAddress.postalCode}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Payment Method Row -->
      <tr>
        <td style="padding-bottom: 35px; font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; font-weight: bold;">
          Payment Method : <span style="color: #4A5E28; font-weight: 500;">${paymentMethod}</span>
        </td>
      </tr>

      <!-- Invoice Items Table -->
      <tr>
        <td>
          <table width="100%" border="0" cellspacing="0" cellpadding="0">
            <thead>
              <tr bgcolor="#FDF2D6">
                <th style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: bold; color: #5A3E2B; text-align: left; text-transform: uppercase; letter-spacing: 0.5px;">Item</th>
                <th style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: bold; color: #5A3E2B; text-align: center; text-transform: uppercase; letter-spacing: 0.5px; width: 80px;">Qty</th>
                <th style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: bold; color: #5A3E2B; text-align: right; text-transform: uppercase; letter-spacing: 0.5px; width: 80px;">Price</th>
                <th style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: bold; color: #5A3E2B; text-align: right; text-transform: uppercase; letter-spacing: 0.5px; width: 100px;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>
        </td>
      </tr>

      <!-- Summary Section -->
      <tr>
        <td align="right" style="padding-top: 20px;">
          <table width="280" border="0" cellspacing="0" cellpadding="0" style="width: 280px;">
            <!-- Shipping Cost -->
            <tr>
              <td style="padding: 6px 0; font-family: 'Poppins', sans-serif; font-size: 14px; font-weight: bold; color: #5A3E2B; text-align: left;">
                Shipping
              </td>
              <td align="right" style="padding: 6px 0; font-family: 'Poppins', sans-serif; font-size: 14px; font-weight: bold; color: #5A3E2B; text-align: right;">
                ${shipping === 0 ? '<span style="color: #4A5E28;">Free</span>' : formatCurrency(shipping)}
              </td>
            </tr>
            <!-- Subtotal -->
            <tr>
              <td style="padding: 6px 0; font-family: 'Poppins', sans-serif; font-size: 14px; color: #8D7F75; text-align: left;">
                Subtotal
              </td>
              <td align="right" style="padding: 6px 0; font-family: 'Poppins', sans-serif; font-size: 14px; color: #8D7F75; text-align: right;">
                ${formatCurrency(subtotal)}
              </td>
            </tr>
            <!-- Tax -->
            <tr>
              <td style="padding: 6px 0; font-family: 'Poppins', sans-serif; font-size: 14px; color: #8D7F75; text-align: left;">
                Tax
              </td>
              <td align="right" style="padding: 6px 0; font-family: 'Poppins', sans-serif; font-size: 14px; color: #8D7F75; text-align: right;">
                ${formatCurrency(tax)}
              </td>
            </tr>
            <!-- Total -->
            <tr>
              <td style="padding: 16px 0 0 0; font-family: 'Poppins', sans-serif; font-size: 16px; font-weight: bold; color: #4A5E28; text-align: left; border-top: 1px solid rgba(196, 164, 130, 0.2);">
                Total
              </td>
              <td align="right" style="padding: 16px 0 0 0; font-family: 'Poppins', sans-serif; font-size: 18px; font-weight: bold; color: #4A5E28; text-align: right; border-top: 1px solid rgba(196, 164, 130, 0.2);">
                ${formatCurrency(total)}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  ${footer}`;
};
