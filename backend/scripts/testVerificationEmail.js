/**
 * Diagnostic: sends a real verification-style email to a target address.
 * Run with: node scripts/testVerificationEmail.js you@example.com
 * 
 * This exactly mimics what happens during user registration.
 */
import 'dotenv/config';
import nodemailer from 'nodemailer';

const targetEmail = process.argv[2];
if (!targetEmail) {
  console.error('Usage: node scripts/testVerificationEmail.js <target-email>');
  process.exit(1);
}

const code = Math.floor(100000 + Math.random() * 900000).toString();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

console.log('\n📬 Sending verification email...');
console.log(`  From: "${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`);
console.log(`  To:   ${targetEmail}`);
console.log(`  Code: ${code}\n`);

try {
  await transporter.verify();
  console.log('✅ SMTP connection verified');

  const info = await transporter.sendMail({
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to: targetEmail,
    subject: 'Verify Your Email Address - Candy Thrift Store',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #4f46e5;">Verify Your Email Address</h2>
        <p>Hi there,</p>
        <p>Your verification code is:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 20px; background-color: #f3f4f6; text-align: center; border-radius: 4px; margin: 15px 0; color: #111827;">
          ${code}
        </div>
        <p>This code will expire in <strong>1 hour</strong>.</p>
        <p style="margin-top: 20px; font-size: 12px; color: #6b7280;">If you did not request this, please disregard this message.</p>
      </div>
    `
  });

  console.log(`✅ Verification email sent! Message ID: ${info.messageId}`);
  console.log(`   Check the inbox (or spam) of: ${targetEmail}`);
} catch (err) {
  console.error('❌ Failed to send email:');
  console.error(`   Code: ${err.code}`);
  console.error(`   Message: ${err.message}`);
  if (err.response) console.error(`   SMTP Response: ${err.response}`);
  process.exit(1);
}
