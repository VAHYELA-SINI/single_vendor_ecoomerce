/**
 * Quick SMTP connectivity test.
 * Run with: node scripts/testEmail.js
 */
import 'dotenv/config';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

console.log('Testing SMTP connection...');
console.log(`  Host: ${process.env.SMTP_HOST}`);
console.log(`  Port: ${process.env.SMTP_PORT}`);
console.log(`  User: ${process.env.SMTP_USER}`);

try {
  await transporter.verify();
  console.log('\n✅ SMTP connection successful!\n');

  const info = await transporter.sendMail({
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to: process.env.SMTP_USER,          // send test email to yourself
    subject: 'Email Test - Candy Thrift Store',
    html: `
      <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; max-width: 500px;">
        <h2 style="color: #4f46e5;">✅ Email is working!</h2>
        <p>This is a real test email sent from your Candy Thrift Store backend.</p>
        <p>Verification emails and password reset emails will now be delivered to real inboxes.</p>
      </div>
    `
  });

  console.log(`✅ Test email sent! Message ID: ${info.messageId}`);
  console.log(`   Check the inbox of ${process.env.SMTP_USER}`);
} catch (err) {
  console.error('\n❌ SMTP Error:', err.message);
  process.exit(1);
}
