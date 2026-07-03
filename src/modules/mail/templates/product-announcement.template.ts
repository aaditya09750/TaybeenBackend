import { getAssetUrl } from "./shared/assets";
import { getBrandFooter } from "./shared/brand-footer";
import { renderButton } from "./shared/button";

export interface ProductAnnouncementData {
  name: string;
  productName?: string;
  productDescription?: string;
  ctaLink?: string;
  frontendUrl: string;
  backendUrl?: string;
}

export const getProductAnnouncementTemplate = (data: ProductAnnouncementData): string => {
  const {
    name,
    productName = "Stuffed Pistachio Dates",
    productDescription = "Made with premium dates and filled with carefully selected pistachios, this indulgent combination brings together natural sweetness, rich flavor, and satisfying crunch in every bite.<br/><br/>Perfect for gifting, sharing, or enjoying as a wholesome everyday treat.",
    ctaLink,
    frontendUrl,
    backendUrl = frontendUrl,
  } = data;

  const logoUrl = getAssetUrl(backendUrl, "logo");
  const branchUrl = getAssetUrl(backendUrl, "decorBranch");
  const heroUrl = getAssetUrl(backendUrl, "productAnnouncementHero");

  const footer = getBrandFooter({ type: "standard", frontendUrl });
  const button = renderButton({
    text: "Discover Now",
    link: ctaLink ?? `${frontendUrl}/products`,
    type: "green",
    align: "left",
  });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Arrival - Taybeen</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Poppins:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
  <style>
    body, p, h1, h2, h3, table, td {
      margin: 0;
      padding: 0;
      font-family: 'Poppins', Helvetica, Arial, sans-serif;
    }
    body {
      background-color: #FDFAF3;
      -webkit-font-smoothing: antialiased;
      -webkit-text-size-adjust: none;
      width: 100% !important;
    }
    @media screen and (max-width: 600px) {
      .email-container {
        width: 100% !important;
        padding-left: 15px !important;
        padding-right: 15px !important;
      }
      .header-table td {
        display: block !important;
        width: 100% !important;
        text-align: center !important;
      }
      .header-hero {
        margin-top: 15px !important;
        width: 160px !important;
        height: auto !important;
      }
    }
  </style>
</head>
<body style="background-color: #FDFAF3; padding: 20px 0; color: #5A3E2B;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #FDFAF3;">
    <tr>
      <td align="center">
        <table class="email-container" width="600" border="0" cellspacing="0" cellpadding="0" style="width: 600px; background-color: #FDFAF3; background-image: url('${branchUrl}'); background-position: right top; background-repeat: no-repeat; background-size: 200px auto; margin: 0 auto; text-align: left;">
          
          <!-- Header Area with Logo and Hero side-by-side -->
          <tr>
            <td style="padding: 30px 20px 10px 20px;">
              <table class="header-table" width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td valign="middle" align="left" style="padding-bottom: 10px;">
                    <a href="${frontendUrl}" target="_blank">
                      <img src="${logoUrl}" alt="Taybeen" width="150" style="display: block; width: 150px;" />
                    </a>
                  </td>
                  <td valign="middle" align="right" style="padding-bottom: 10px;">
                    <img class="header-hero" src="${heroUrl}" alt="New Arrival hero" width="180" style="display: block; width: 180px;" />
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Title -->
          <tr>
            <td style="padding: 20px 20px 20px 20px;">
              <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 24px; font-weight: bold; color: #4A5E28; margin: 0;">
                Introducing Our Newest Addition
              </h1>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 0 20px; font-family: 'Poppins', Helvetica, sans-serif; font-size: 15px; color: #5A3E2B; line-height: 1.6;">
              <p style="margin: 0 0 16px 0;">Hi ${name},</p>
              
              <p style="margin: 0 0 16px 0;">We're delighted to introduce our newest creation — <strong style="color: #4A5E28;">${productName}</strong>.</p>
              
              <p style="margin: 0 0 20px 0;">${productDescription}</p>
              
              ${button}
              
              <p style="margin: 24px 0 12px 0;">Be among the first to experience this delicious new addition to the Taybeen collection!</p>
              ${footer}`;
};
