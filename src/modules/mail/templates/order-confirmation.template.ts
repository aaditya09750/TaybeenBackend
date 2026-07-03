import { getBrandHeader } from "./shared/brand-header";
import { getBrandFooter } from "./shared/brand-footer";
import { renderButton } from "./shared/button";
import { formatCurrency } from "./shared/utils";

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export const getOrderConfirmationTemplate = (
  name: string,
  orderId: string,
  totalAmount: number,
  items: OrderItem[],
  frontendUrl: string,
  backendUrl: string = frontendUrl
): string => {
  const header = getBrandHeader(
    frontendUrl,
    {
      bgColor: "#FDFAF3",
    },
    backendUrl
  );
  const footer = getBrandFooter({ type: "standard", frontendUrl });

  // Track order CTA button
  const button = renderButton({
    text: "View Your Order",
    link: `${frontendUrl}/my-account`,
    type: "brown",
    align: "center",
  });

  const itemsRows = items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; border-bottom: 1px solid rgba(196, 164, 130, 0.2); text-align: left;">
        ${item.name}
      </td>
      <td style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; border-bottom: 1px solid rgba(196, 164, 130, 0.2); text-align: center;">
        ${String(item.quantity).padStart(2, "0")}
      </td>
      <td style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; border-bottom: 1px solid rgba(196, 164, 130, 0.2); text-align: right; font-weight: 500;">
        ${formatCurrency(item.price * item.quantity)}
      </td>
    </tr>
  `
    )
    .join("");

  return `${header}
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 15px; color: #5A3E2B; line-height: 1.6; text-align: left;">
      <tr>
        <td style="padding-top: 10px;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 24px; font-weight: bold; color: #4A5E28; margin: 0 0 20px 0; text-align: center;">Thank You for Your Purchase!</h2>
          
          <p style="margin: 0 0 24px 0; text-align: center;">Hello ${name}, your order <strong>#${orderId}</strong> has been successfully received and is now being prepared for shipping.</p>
          
          <!-- Order Items Table -->
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 30px; border: 1px solid rgba(196, 164, 130, 0.3); border-radius: 8px; overflow: hidden;">
            <thead>
              <tr bgcolor="#FDF2D6">
                <th style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: bold; color: #5A3E2B; text-align: left; text-transform: uppercase; letter-spacing: 0.5px;">Item</th>
                <th style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: bold; color: #5A3E2B; text-align: center; text-transform: uppercase; letter-spacing: 0.5px; width: 60px;">Qty</th>
                <th style="padding: 12px 10px; font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: bold; color: #5A3E2B; text-align: right; text-transform: uppercase; letter-spacing: 0.5px; width: 100px;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
              <tr>
                <td colspan="2" style="padding: 16px 10px 12px 10px; font-family: 'Poppins', sans-serif; font-size: 15px; font-weight: bold; color: #4A5E28; text-align: right;">
                  Grand Total:
                </td>
                <td style="padding: 16px 10px 12px 10px; font-family: 'Poppins', sans-serif; font-size: 16px; font-weight: bold; color: #4A5E28; text-align: right;">
                  ${formatCurrency(totalAmount)}
                </td>
              </tr>
            </tbody>
          </table>
          
          <p style="margin: 0 0 16px 0; text-align: center; font-size: 14px; color: #8D7F75;">We will update you with your package tracking details as soon as your shipment is dispatched.</p>
          
          ${button}
        </td>
      </tr>
    </table>
  ${footer}`;
};
