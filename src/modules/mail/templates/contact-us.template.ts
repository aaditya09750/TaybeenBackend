import { getBrandHeader } from "./shared/brand-header";
import { getBrandFooter } from "./shared/brand-footer";

export interface ContactUsTemplateData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  frontendUrl: string;
  backendUrl?: string;
}

export const getContactUsTemplate = ({
  name,
  email,
  phone,
  subject,
  message,
  frontendUrl,
  backendUrl = frontendUrl,
}: ContactUsTemplateData): string => {
  const header = getBrandHeader(
    frontendUrl,
    {
      bgColor: "#FDFAF3",
      title: "Contact Inquiry",
      titleColor: "#4A5E28",
    },
    backendUrl
  );
  const footer = getBrandFooter({ type: "standard", frontendUrl });

  // Escape HTML or format the message line breaks
  const formattedMessage = message.replace(/\n/g, "<br/>");

  return `${header}
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="font-family: 'Poppins', Helvetica, Arial, sans-serif; font-size: 15px; color: #5A3E2B; line-height: 1.6; text-align: left;">
      <tr>
        <td style="padding-top: 10px;">
          <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 24px; font-weight: bold; color: #768C3A; margin: 0 0 20px 0;">New Contact Form Submission</h2>
          
          <p style="margin: 0 0 20px 0; color: #5A3E2B;">You have received a new message from the Contact Us form on the website. Here are the details:</p>
          
          <!-- Details Card -->
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #FDFBF7; border: 1px solid #E8DFD5; border-radius: 8px; margin-bottom: 24px; border-collapse: separate; overflow: hidden;">
            <tr>
              <td style="padding: 16px; border-bottom: 1px solid #E8DFD5; width: 30%; font-weight: 600; color: #5A3E2B; background-color: #F6F1E9;">Name:</td>
              <td style="padding: 16px; border-bottom: 1px solid #E8DFD5; color: #5A3E2B;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 16px; border-bottom: 1px solid #E8DFD5; font-weight: 600; color: #5A3E2B; background-color: #F6F1E9;">Email:</td>
              <td style="padding: 16px; border-bottom: 1px solid #E8DFD5; color: #5A3E2B;"><a href="mailto:${email}" style="color: #768C3A; text-decoration: none; font-weight: 500;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 16px; border-bottom: 1px solid #E8DFD5; font-weight: 600; color: #5A3E2B; background-color: #F6F1E9;">Phone:</td>
              <td style="padding: 16px; border-bottom: 1px solid #E8DFD5; color: #5A3E2B;">${phone || "N/A"}</td>
            </tr>
            <tr>
              <td style="padding: 16px; font-weight: 600; color: #5A3E2B; background-color: #F6F1E9;">Subject:</td>
              <td style="padding: 16px; color: #5A3E2B; font-weight: 500;">${subject}</td>
            </tr>
          </table>
          
          <h3 style="font-family: 'Playfair Display', Georgia, serif; font-size: 18px; font-weight: bold; color: #5A3E2B; margin: 0 0 12px 0;">Message:</h3>
          <div style="background-color: #FDFAF3; border-left: 4px solid #768C3A; padding: 16px; margin: 0 0 24px 0; font-style: italic; color: #5A3E2B; border-radius: 0 8px 8px 0; line-height: 1.6;">
            ${formattedMessage}
          </div>
          
          <p style="margin: 0 0 20px 0; font-size: 14px; color: #8D7F75;">To respond, you can reply directly to this email or copy the email address provided above.</p>
        </td>
      </tr>
    </table>
  ${footer}`;
};
