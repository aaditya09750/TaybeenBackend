import * as dotenv from "dotenv";
import * as path from "path";
import * as nodemailer from "nodemailer";
import { getWelcomeTemplate } from "../src/modules/mail/templates/templates";

// Load environment variables from the parent .env file
dotenv.config({ path: path.join(__dirname, "../.env") });

async function testEmail() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const fromName = process.env.SMTP_FROM_NAME ?? "Taybeen Support";
  const fromEmail = process.env.SMTP_FROM_EMAIL ?? "no-reply@taybeen.local";

  console.log("------------------------------------------");
  console.log("TAYBEEN SMTP CONNECTION TEST SCRIPT");
  console.log("------------------------------------------");
  console.log(`SMTP Host:       ${host}`);
  console.log(`SMTP Port:       ${port}`);
  console.log(`Secure Mode:     ${secure}`);
  console.log(`SMTP User:       ${user}`);
  console.log(`From Name:       ${fromName}`);
  console.log(`From Email:      ${fromEmail}`);
  console.log("------------------------------------------");

  if (!host || !user || !pass) {
    console.error(
      "ERROR: SMTP_HOST, SMTP_USER, and SMTP_PASS must be configured in your .env file."
    );
    process.exit(1);
  }

  // Set up the nodemailer connection
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  // Get the HTML welcome template we created
  const html = getWelcomeTemplate("Taybeen Member");

  try {
    console.log(`Attempting to send test email to ${user}...`);
    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: user, // Sends to yourself for testing
      subject: "Taybeen - SMTP Test Welcomer",
      html,
    });
    console.log("\nSUCCESS: Email sent successfully!");
    console.log(`Message ID: ${info.messageId}`);
    console.log("Please check your inbox (or spam folder) for the test email.");
  } catch (error) {
    console.error("\nFAILURE: Failed to send test email.");
    console.error(error);
  }
}

testEmail();
