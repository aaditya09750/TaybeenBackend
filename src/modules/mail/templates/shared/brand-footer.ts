interface BrandFooterOptions {
  type: "standard" | "invoice";
  frontendUrl: string;
}

export function getBrandFooter(options: BrandFooterOptions): string {
  const currentYear = new Date().getFullYear();
  let footerContent = "";

  if (options.type === "invoice") {
    footerContent = `
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 60px; border-top: 1px solid rgba(196, 164, 130, 0.2); padding-top: 30px;">
        <tr>
          <td align="center" style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 13px; color: #4A5E28; font-style: italic; line-height: 1.6;">
            <p style="margin: 0 0 4px 0;">Thank you for your business!</p>
            <p style="margin: 0;">For any questions, please contact us at <a href="mailto:contactus@taybeen.com" style="color: #4A5E28; text-decoration: none; font-weight: 500;">contactus@taybeen.com</a></p>
          </td>
        </tr>
      </table>
    `;
  } else {
    footerContent = `
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 40px; border-top: 1px solid rgba(196, 164, 130, 0.2); padding-top: 30px;">
        <tr>
          <td style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 14px; color: #5A3E2B; line-height: 1.6;">
            <p style="margin: 0;">Warm regards,</p>
            <p style="margin: 0; font-weight: 600; color: #5A3E2B;">Team Taybeen</p>
            <p style="margin: 4px 0 0 0;"><a href="mailto:contactus@taybeen.com" style="color: #5A3E2B; text-decoration: none; font-weight: 500;">contactus@taybeen.com</a></p>
          </td>
        </tr>
        <tr>
          <td align="center" style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 11px; color: #8D7F75; padding-top: 30px; line-height: 1.4;">
            <p style="margin: 0 0 6px 0;">&copy; ${currentYear} Taybeen. All rights reserved.</p>
            <p style="margin: 0;">Premium Dates &amp; Gifts | <a href="${options.frontendUrl}" target="_blank" style="color: #8D7F75; text-decoration: none;">www.taybeen.com</a></p>
          </td>
        </tr>
      </table>
    `;
  }

  return `
            </td>
          </tr>
          <!-- Footer Row -->
          <tr>
            <td style="padding: 20px 20px 40px 20px;">
              ${footerContent}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}
