import { getAssetUrl } from "./assets";

interface BrandHeaderOptions {
  bgColor?: string; // e.g. '#FDFAF3' or '#FFFFFF'
  title?: string; // e.g. 'INVOICE'
  titleColor?: string; // e.g. '#4A5E28'
  showDecorativeBranch?: boolean;
}

export function getBrandHeader(
  frontendUrl: string,
  options: BrandHeaderOptions = {},
  backendUrl: string = frontendUrl
): string {
  const bgColor = options.bgColor ?? "#FDFAF3";
  const title = options.title ?? "";
  const titleColor = options.titleColor ?? "#4A5E28";

  const logoUrl = getAssetUrl(backendUrl, "logo");
  const branchUrl = getAssetUrl(backendUrl, "decorBranch");

  // Dynamic background image for promotional/offer decorative branch if enabled
  const containerBgStyle = options.showDecorativeBranch
    ? `background-image: url('${branchUrl}'); background-position: right top; background-repeat: no-repeat; background-size: 200px auto;`
    : "";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title || "Taybeen"}</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Poppins:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
  <style>
    /* CSS Reset */
    body, p, h1, h2, h3, h4, h5, h6, table, td {
      margin: 0;
      padding: 0;
      font-family: 'Poppins', Helvetica, Arial, sans-serif;
    }
    body {
      background-color: ${bgColor};
      -webkit-font-smoothing: antialiased;
      -webkit-text-size-adjust: none;
      width: 100% !important;
      height: 100% !important;
    }
    table {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      border: 0;
      height: auto;
      line-height: 100%;
      outline: none;
      text-decoration: none;
    }
    
    /* Responsive styling */
    @media screen and (max-width: 600px) {
      .email-container {
        width: 100% !important;
        padding-left: 15px !important;
        padding-right: 15px !important;
      }
      .col-stack {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
      }
      .col-gap {
        height: 20px !important;
      }
      .table-responsive {
        width: 100% !important;
      }
      .align-right-mobile {
        text-align: left !important;
      }
      .padding-mobile {
        padding: 20px 15px !important;
      }
    }
  </style>
</head>
<body style="background-color: ${bgColor}; padding: 20px 0; color: #5A3E2B;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: ${bgColor};">
    <tr>
      <td align="center">
        <!-- Main Email Container -->
        <table class="email-container" width="600" border="0" cellspacing="0" cellpadding="0" style="width: 600px; background-color: ${bgColor}; ${containerBgStyle} text-align: left; margin: 0 auto;">
          <!-- Logo Row -->
          <tr>
            <td align="center" style="padding: 30px 20px 20px 20px;">
              <a href="${frontendUrl}" target="_blank">
                <img src="${logoUrl}" alt="Taybeen" width="160" style="display: block; width: 160px; max-width: 100%;" />
              </a>
            </td>
          </tr>
          ${
            title
              ? `<!-- Title Row -->
          <tr>
            <td align="center" style="padding: 10px 20px 30px 20px;">
              <h1 style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 20px; font-weight: 600; color: ${titleColor}; letter-spacing: 2px; text-transform: uppercase; margin: 0;">${title}</h1>
            </td>
          </tr>`
              : ""
          }
          <!-- Content start here -->
          <tr>
            <td style="padding: 0 20px;">`;
}
