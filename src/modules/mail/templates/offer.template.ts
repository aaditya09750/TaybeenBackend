import { getBrandHeader } from "./shared/brand-header";
import { getBrandFooter } from "./shared/brand-footer";
import { renderButton } from "./shared/button";

export interface OfferTemplateData {
  name: string;
  offerTitle?: string;
  offerSubtitle?: string;
  offerDescription?: string;
  validUntil?: string;
  ctaLink?: string;
  frontendUrl: string;
  backendUrl?: string;
}

export const getOfferTemplate = (data: OfferTemplateData): string => {
  const {
    name,
    offerTitle = "Exclusive Offer Awaits!",
    offerSubtitle = "Enjoy special savings on premium dates and curated gift collections.",
    offerDescription = "Treat yourself to something special.<br/><br/>For a limited time, enjoy 15% OFF on your favorite Taybeen products. From premium dates to beautifully curated gift boxes, now is the perfect time to indulge or share a thoughtful gift with loved ones.",
    validUntil = "1st July",
    ctaLink,
    frontendUrl,
    backendUrl = frontendUrl,
  } = data;

  const header = getBrandHeader(
    frontendUrl,
    {
      bgColor: "#FDFAF3",
      showDecorativeBranch: true,
    },
    backendUrl
  );
  const footer = getBrandFooter({ type: "standard", frontendUrl });

  const shopLink = ctaLink ?? `${frontendUrl}/products`;

  const button = renderButton({
    text: "Shop Now",
    link: shopLink,
    type: "green",
    align: "left",
  });

  return `${header}
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 15px; color: #5A3E2B; line-height: 1.6; text-align: left;">
      <tr>
        <td style="padding-top: 10px;">
          <!-- Offer Headings -->
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 26px; font-weight: bold; color: #4A5E28; margin: 0 0 8px 0;">
            ${offerTitle}
          </h2>
          <p style="font-family: 'Poppins', sans-serif; font-size: 14px; color: #5A3E2B; margin: 0 0 24px 0;">
            ${offerSubtitle}
          </p>

          <!-- Greetings and Body -->
          <p style="margin: 0 0 16px 0;">Hi ${name},</p>
          <p style="margin: 0 0 16px 0;">${offerDescription}</p>

          <!-- Shop CTA -->
          ${button}

          <!-- Expiry Highlight -->
          ${
            validUntil
              ? `<p style="font-family: 'Poppins', sans-serif; font-size: 15px; font-weight: bold; color: #F7A503; margin: 24px 0 20px 0;">
                  Hurry, this offer is valid until ${validUntil}!
                </p>`
              : ""
          }

          <p style="margin: 0 0 12px 0; font-size: 14px; color: #8D7F75;">Thank you for choosing Taybeen!</p>
        </td>
      </tr>
    </table>
  ${footer}`;
};
