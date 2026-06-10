import nodemailer from 'nodemailer';

// Create a transporter using SMTP settings
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: parseInt(process.env.SMTP_PORT || '2525'),
    auth: {
      user: process.env.SMTP_USER || 'mock_user',
      pass: process.env.SMTP_PASS || 'mock_pass'
    }
  });
};

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();
    const mailOptions = {
      from: `"${process.env.FROM_NAME || 'Candy Thrift Store'}" <${process.env.FROM_EMAIL || 'noreply@candythrift.com'}>`,
      to,
      subject,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Error sending email:', error.message);
    // Do not crash, log and return null
    return null;
  }
};

// Customer Emails
export const sendWelcomeEmail = async (user) => {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #4f46e5;">Welcome to Candy Thrift Store, ${user.name}!</h2>
      <p>Thank you for registering on our platform. We are thrilled to have you as part of our community of thrifters.</p>
      <p>To start browsing our collection of clothes and vintage thrift wears, please click the link below:</p>
      <a href="${process.env.CLIENT_URL}" style="display: inline-block; padding: 10px 20px; background-color: #4f46e5; color: white; text-decoration: none; border-radius: 4px; margin-top: 10px;">Visit Our Store</a>
      <p style="margin-top: 20px; font-size: 12px; color: #6b7280;">If you did not sign up for this account, you can ignore this email.</p>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: 'Welcome to Candy Thrift Store!',
    html
  });
};

export const sendVerificationEmail = async (user, code) => {
  console.log(`\n====================================`);
  console.log(`[DEMO EMAIL] Verification code for ${user.email}: ${code}`);
  console.log(`====================================\n`);
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #4f46e5;">Verify Your Email Address</h2>
      <p>Hi ${user.name},</p>
      <p>Your verification code is: </p>
      <div style="font-size: 24px; font-weight: bold; letter-spacing: 4px; padding: 15px; background-color: #f3f4f6; text-align: center; border-radius: 4px; margin: 15px 0; color: #111827;">
        ${code}
      </div>
      <p>This code will expire in 1 hour.</p>
      <p style="margin-top: 20px; font-size: 12px; color: #6b7280;">If you did not request this, please disregard this message.</p>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: 'Verify Your Email Address - Candy Thrift Store',
    html
  });
};

export const sendPasswordResetEmail = async (user, code) => {
  console.log(`\n====================================`);
  console.log(`[DEMO EMAIL] Password reset code for ${user.email}: ${code}`);
  console.log(`====================================\n`);
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #ef4444;">Reset Your Password</h2>
      <p>Hi ${user.name},</p>
      <p>You requested to reset your password. Use the verification code below to complete the reset process:</p>
      <div style="font-size: 24px; font-weight: bold; letter-spacing: 4px; padding: 15px; background-color: #f3f4f6; text-align: center; border-radius: 4px; margin: 15px 0; color: #111827;">
        ${code}
      </div>
      <p>This code will expire in 1 hour.</p>
      <p style="margin-top: 20px; font-size: 12px; color: #6b7280;">If you did not request a password reset, you can safely ignore this email.</p>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: 'Reset Your Password - Candy Thrift Store',
    html
  });
};

export const sendOrderConfirmationEmail = async (user, order) => {
  const itemsList = order.products
    .map(
      (item) =>
        `<li>${item.name} (${item.variant || 'Standard'}) - Qty: ${item.quantity} - ₦${item.price}</li>`
    )
    .join('');

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #10b981;">Order Confirmed!</h2>
      <p>Hi ${user.name},</p>
      <p>Thank you for your order! We have received your payment and are processing it.</p>
      <p><strong>Order ID:</strong> ${order._id}</p>
      <p><strong>Payment Reference:</strong> ${order.paymentReference}</p>
      <h3>Items Ordered:</h3>
      <ul>${itemsList}</ul>
      <p><strong>Total Amount:</strong> ₦${order.totalAmount}</p>
      <p>We will send another update once your package has shipped.</p>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: 'Order Confirmed - Candy Thrift Store',
    html
  });
};

export const sendShippingEmail = async (user, order) => {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #3b82f6;">Your Order Has Shipped!</h2>
      <p>Hi ${user.name},</p>
      <p>Great news! Your order (ID: <strong>${order._id}</strong>) is on its way.</p>
      <p>It is currently being shipped to:</p>
      <p style="padding: 10px; background-color: #f9fafb; border-radius: 4px;">
        ${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state}, ${order.shippingAddress.postalCode}, ${order.shippingAddress.country}
      </p>
      <p>You can track the updates on your profile page.</p>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: 'Your Order Has Been Shipped - Candy Thrift Store',
    html
  });
};

export const sendDeliveryEmail = async (user, order) => {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #10b981;">Order Delivered!</h2>
      <p>Hi ${user.name},</p>
      <p>Your order (ID: <strong>${order._id}</strong>) has been successfully delivered.</p>
      <p>Thank you for shopping with us! We hope to see you again soon.</p>
      <a href="${process.env.CLIENT_URL}/orders" style="display: inline-block; padding: 10px 20px; background-color: #10b981; color: white; text-decoration: none; border-radius: 4px;">Write a Review</a>
    </div>
  `;
  return await sendEmail({
    to: user.email,
    subject: 'Your Order Has Been Delivered - Candy Thrift Store',
    html
  });
};

// Admin Emails
export const sendAdminNewOrderEmail = async (adminUser, order) => {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #4f46e5;">New Order Placed!</h2>
      <p>Hi Admin ${adminUser.name},</p>
      <p>A new order has been received.</p>
      <p><strong>Order ID:</strong> ${order._id}</p>
      <p><strong>Total Amount:</strong> ₦${order.totalAmount}</p>
      <p><strong>Payment Status:</strong> ${order.paymentStatus}</p>
      <a href="${process.env.CLIENT_URL}/admin/orders" style="display: inline-block; padding: 10px 20px; background-color: #4f46e5; color: white; text-decoration: none; border-radius: 4px;">View in Admin Panel</a>
    </div>
  `;
  return await sendEmail({
    to: adminUser.email,
    subject: 'New Order Alert - Candy Thrift Store Admin',
    html
  });
};

export const sendAdminLowStockAlert = async (adminUser, product) => {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #ef4444;">Low Inventory Alert!</h2>
      <p>Hi Admin ${adminUser.name},</p>
      <p>The product <strong>${product.name}</strong> is running low on stock.</p>
      <p><strong>Current Stock:</strong> ${product.stock} units remaining.</p>
      <a href="${process.env.CLIENT_URL}/admin/products" style="display: inline-block; padding: 10px 20px; background-color: #ef4444; color: white; text-decoration: none; border-radius: 4px;">Manage Inventory</a>
    </div>
  `;
  return await sendEmail({
    to: adminUser.email,
    subject: `Low Stock Alert: ${product.name}`,
    html
  });
};
