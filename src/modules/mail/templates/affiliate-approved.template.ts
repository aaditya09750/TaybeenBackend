import { getAssetUrl } from "./shared/assets";
import { getBrandFooter } from "./shared/brand-footer";

export interface AffiliateApprovedData {
  name: string;
  couponCode: string;
  frontendUrl: string;
  backendUrl?: string;
}

export const getAffiliateApprovedTemplate = (data: AffiliateApprovedData): string => {
  const { name, couponCode, frontendUrl, backendUrl = frontendUrl } = data;

  const logoUrl = getAssetUrl(backendUrl, "logo");
  const branchUrl = getAssetUrl(backendUrl, "decorBranch");
  const heroUrl = getAssetUrl(backendUrl, "affiliateApprovedHero");

  const footer = getBrandFooter({ type: "standard", frontendUrl });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Affiliate Application Approved - Taybeen</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Poppins:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
  <style>
    body, p, h1, h2, h3, ul, li, table, td {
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
      .coupon-table td {
        display: block !important;
        width: 100% !important;
        text-align: center !important;
      }
      .copy-btn-container {
        margin-top: 10px !important;
        text-align: center !important;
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
                    <img class="header-hero" src="${heroUrl}" alt="Bowl of Dates" width="180" style="display: block; width: 180px;" />
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Title -->
          <tr>
            <td style="padding: 20px 20px 20px 20px;">
              <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 24px; font-weight: bold; color: #5A3E2B; margin: 0 0 4px 0;">
                Great News!
              </h2>
              <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 22px; font-weight: bold; color: #768C3A; margin: 0;">
                Affiliate Application Approved!
              </h1>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 0 20px; font-family: 'Poppins', Helvetica, sans-serif; font-size: 15px; color: #5A3E2B; line-height: 1.6;">
              <p style="margin: 0 0 16px 0;">Hi ${name},</p>
              
              <p style="margin: 0 0 24px 0;">We're excited to have you as part of our affiliate community and look forward to growing together.</p>
              
              <!-- Coupon Code Card -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 24px; background-color: #FFFFFF; border: 1px solid rgba(196, 164, 130, 0.4); border-radius: 12px; border-collapse: separate; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="font-family: 'Poppins', sans-serif; font-size: 13px; font-weight: bold; color: #5A3E2B; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 0.5px;">Your Affiliate Coupon Code:</h3>
                    
                    <table class="coupon-table" width="100%" border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="left" style="font-family: 'Poppins', sans-serif; font-size: 24px; font-weight: bold; color: #4A5E28; letter-spacing: 1px;">
                          ${couponCode}
                        </td>
                        <td align="right" class="copy-btn-container" style="font-family: 'Poppins', sans-serif;">
                          <a href="${frontendUrl}/profile" target="_blank" style="display: inline-block; border: 1px solid rgba(196, 164, 130, 0.4); border-radius: 6px; padding: 6px 12px; font-size: 12px; font-weight: bold; color: #5A3E2B; background-color: #FDFAF3; text-decoration: none; text-transform: uppercase;">
                            Copy
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 24px 0; font-size: 14px; color: #8D7F75;">You can start sharing this code with your friends, family, audience, and network right away. Whenever someone makes a purchase using your coupon code, you'll be eligible to earn rewards or commissions according to our affiliate program terms.</p>

              <!-- What's Next Section -->
              <h3 style="font-family: 'Poppins', sans-serif; font-size: 15px; font-weight: bold; color: #5A3E2B; margin: 0 0 12px 0;">What's Next?</h3>
              <ul style="margin: 0 0 24px 0; padding-left: 20px; font-size: 14px; color: #5A3E2B; line-height: 1.8;">
                <li style="margin-bottom: 6px;">Share your unique coupon code.</li>
                <li style="margin-bottom: 6px;">Encourage others to use it during checkout.</li>
                <li>Track your referrals and rewards through your affiliate account.</li>
              </ul>

              <p style="margin: 0 0 16px 0; font-size: 14px; color: #8D7F75;">If you have any questions or need support, feel free to reach out to us at <a href="mailto:contactus@taybeen.com" style="color: #4A5E28; text-decoration: none;">contactus@taybeen.com</a>.</p>
              <p style="margin: 0; font-size: 14px; color: #5A3E2B;">Thank you for being a part of <strong style="color: #5A3E2B;">Taybeen</strong>.</p>
              ${footer}`;
};
