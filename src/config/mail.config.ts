import { registerAs } from "@nestjs/config";

export default registerAs("mail", () => ({
  host: process.env.SMTP_HOST ?? "",
  port: parseInt(process.env.SMTP_PORT ?? "587", 10),
  secure: process.env.SMTP_SECURE === "true",
  user: process.env.SMTP_USER ?? "",
  pass: process.env.SMTP_PASS ?? "",
  fromName: process.env.SMTP_FROM_NAME ?? "Taybeen Support",
  fromEmail: process.env.SMTP_FROM_EMAIL ?? "no-reply@taybeen.local",
}));

export const MAIL_CONFIG_KEY = "mail";
