import { getBrandHeader } from "./shared/brand-header";
import { getBrandFooter } from "./shared/brand-footer";
import { renderButton } from "./shared/button";

export const getPasswordResetTemplate = (
  name: string,
  resetLink: string,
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
  const button = renderButton({
    text: "Reset Password",
    link: resetLink,
    type: "brown",
    align: "left",
  });

  return `${header}
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 15px; color: #5A3E2B; line-height: 1.6; text-align: left;">
      <tr>
        <td style="padding-top: 10px;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 26px; font-weight: bold; color: #768C3A; margin: 0 0 24px 0;">Reset Your Password</h2>
          
          <p style="margin: 0 0 16px 0;">Hi ${name},</p>
          
          <p style="margin: 0 0 16px 0;">We received a request to reset your password for your Taybeen account.</p>
          
          <p style="margin: 0 0 8px 0;">Click the button below to create a new password:</p>
          
          ${button}
          
          <p style="margin: 0 0 12px 0; font-size: 14px; color: #8D7F75;">If you didn't request a password reset, you can safely ignore this email.</p>
          
          <p style="margin: 0 0 20px 0; font-size: 14px; color: #8D7F75;">For security reasons, this link will expire after a limited time.</p>
        </td>
      </tr>
    </table>
  ${footer}`;
};
