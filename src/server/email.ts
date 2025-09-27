// Simple email service for development/testing
// In production, this would integrate with a real email service like SendGrid, Mailgun, etc.

interface EmailOptions {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  // For development/testing, just log the email
  console.log("📧 EMAIL SENT:");
  console.log("To:", options.to);
  console.log("Subject:", options.subject);
  console.log("---");
  if (options.text) {
    console.log("Text:", options.text);
  }
  if (options.html) {
    console.log("HTML:", options.html);
  }
  console.log("---");

  // In production, you would integrate with a real email service:
  // - SendGrid: sgMail.send(options)
  // - Mailgun: mailgun.messages().send(options)
  // - Nodemailer: transporter.sendMail(options)
  // - etc.
}