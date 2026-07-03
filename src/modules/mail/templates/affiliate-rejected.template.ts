import { getAssetUrl } from "./shared/assets";
import { getBrandFooter } from "./shared/brand-footer";

export interface AffiliateRejectedData {
  name: string;
  frontendUrl: string;
  backendUrl?: string;
}

export const getAffiliateRejectedTemplate = (data: AffiliateRejectedData): string => {
  const { name, frontendUrl, backendUrl = frontendUrl } = data;

  const logoUrl = getAssetUrl(backendUrl, "logo");
  const branchUrl = getAssetUrl(backendUrl, "decorBranch");

  const footer = getBrandFooter({ type: "standard", frontendUrl });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Affiliate Application Update - Taybeen</title>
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
    }
  </style>
</head>
<body style="background-color: #FDFAF3; padding: 20px 0; color: #5A3E2B;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #FDFAF3;">
    <tr>
      <td align="center">
        <table class="email-container" width="600" border="0" cellspacing="0" cellpadding="0" style="width: 600px; background-color: #FDFAF3; background-image: url('${branchUrl}'); background-position: right top; background-repeat: no-repeat; background-size: 200px auto; margin: 0 auto; text-align: left;">
          
          <!-- Logo Row (Left Aligned) -->
          <tr>
            <td style="padding: 30px 20px 20px 20px;">
              <a href="${frontendUrl}" target="_blank">
                <img src="${logoUrl}" alt="Taybeen" width="150" style="display: block; width: 150px;" />
              </a>
            </td>
          </tr>

          <!-- Title (Centered) -->
          <tr>
            <td align="center" style="padding: 20px 20px 30px 20px;">
              <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 22px; font-weight: bold; color: #5A3E2B; margin: 0;">
                Update on Your Affiliate Application
              </h1>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 0 20px; font-family: 'Poppins', Helvetica, sans-serif; font-size: 15px; color: #5A3E2B; line-height: 1.6;">
              <p style="margin: 0 0 16px 0;">Hi ${name},</p>
              
              <p style="margin: 0 0 16px 0;">Thank you for your interest in joining the Taybeen Affiliate Program.</p>
              
              <p style="margin: 0 0 16px 0;">After reviewing your application, we regret to inform you that we are unable to approve it at this time. This decision is based on our current affiliate program requirements and review criteria.</p>
              
              <p style="margin: 0 0 24px 0;">We appreciate the time and effort you took to apply and encourage you to apply again in the future as our program continues to grow.</p>

              <p style="margin: 0 0 16px 0; font-size: 14px; color: #8D7F75;">If you have any questions or need support, feel free to reach out to us at <a href="mailto:contactus@taybeen.com" style="color: #4A5E28; text-decoration: none;">contactus@taybeen.com</a>.</p>
              <p style="margin: 0; font-size: 14px; color: #5A3E2B;">Thank you for being a part of <strong style="color: #5A3E2B;">Taybeen</strong>.</p>
              ${footer}`;
};
