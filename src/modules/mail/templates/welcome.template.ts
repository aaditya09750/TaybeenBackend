import { getAssetUrl } from "./shared/assets";
import { getBrandFooter } from "./shared/brand-footer";
import { renderButton } from "./shared/button";

export const getWelcomeTemplate = (
  name: string,
  frontendUrl: string,
  backendUrl: string = frontendUrl
): string => {
  const logoUrl = getAssetUrl(backendUrl, "logo");
  const branchUrl = getAssetUrl(backendUrl, "decorBranch");
  const heroUrl = getAssetUrl(backendUrl, "welcomeHero");

  const footer = getBrandFooter({ type: "standard", frontendUrl });
  const button = renderButton({
    text: "Shop Now",
    link: `${frontendUrl}/products`,
    type: "green",
    align: "left",
  });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Taybeen</title>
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
        width: 150px !important;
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
                    <img class="header-hero" src="${heroUrl}" alt="Taybeen Premium Dates" width="180" style="display: block; width: 180px;" />
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Welcome Centered Title -->
          <tr>
            <td align="center" style="padding: 20px 20px 30px 20px;">
              <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 26px; font-weight: bold; color: #4A5E28; letter-spacing: 0.5px; margin: 0; text-transform: uppercase;">
                Welcome to Taybeen!
              </h1>
            </td>
          </tr>

          <!-- Main Content td is open, footer will close it -->
          <tr>
            <td style="padding: 0 20px; font-family: 'Poppins', Helvetica, sans-serif; font-size: 15px; color: #5A3E2B; line-height: 1.6;">
              <p style="margin: 0 0 16px 0;">Hi ${name},</p>
              
              <p style="margin: 0 0 16px 0;">Welcome to Taybeen!</p>
              
              <p style="margin: 0 0 16px 0;">We're delighted to have you join our community and discover the finest collection of premium dates and thoughtfully curated gifts.</p>
              
              <p style="margin: 0 0 16px 0;">At Taybeen, we believe in sharing nature's goodness through products that are wholesome, nourishing, and crafted with care. Whether you're looking for a healthy everyday snack or a meaningful gift, we're here to make every experience special.</p>
              
              <p style="margin: 0 0 24px 0;">As a valued member, you'll be among the first to hear about new arrivals, exclusive offers, and seasonal collections.</p>
              
              ${button}
              
              <p style="margin: 24px 0 12px 0; font-weight: 500;">Thank you for being part of the <span style="color: #5A3E2B; font-weight: bold;">Taybeen</span> family.</p>
              ${footer}`;
};
