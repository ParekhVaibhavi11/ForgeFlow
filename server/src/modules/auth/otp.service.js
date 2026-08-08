const nodemailer = require('nodemailer');
const env = require('../../config/env');

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Creates nodemailer transport instance using env SMTP settings or Ethereal fallback
 */
const getTransporter = async () => {
  if (env.SMTP.HOST && env.SMTP.USER && env.SMTP.PASS) {
    return nodemailer.createTransport({
      host: env.SMTP.HOST,
      port: env.SMTP.PORT || 587,
      secure: env.SMTP.PORT === 465,
      auth: {
        user: env.SMTP.USER,
        pass: env.SMTP.PASS
      }
    });
  }

  // Auto-generate test account if no SMTP credentials configured
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
};

/**
 * Sends the 6-digit OTP code via email using nodemailer
 */
const sendOtpEmail = async (toEmail, otpCode) => {
  try {
    const transporter = await getTransporter();

    const mailOptions = {
      from: env.SMTP.FROM || '"ForgeFlow MES" <noreply@forgeflow.com>',
      to: toEmail,
      subject: `Your ForgeFlow Verification OTP Code: ${otpCode}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 500px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #0d9488; margin: 0; font-size: 22px;">ForgeFlow MES</h2>
            <p style="font-size: 12px; color: #64748b; margin-top: 4px;">Password Reset Verification</p>
          </div>
          <p style="font-size: 14px; color: #334155;">Hello,</p>
          <p style="font-size: 14px; color: #334155;">You requested a password reset for your ForgeFlow account. Use the following 6-digit OTP code to verify your request:</p>
          <div style="background-color: #f0fdfa; border: 1px solid #ccfbf1; border-radius: 8px; padding: 15px; text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; font-family: monospace; letter-spacing: 8px; color: #0f766e;">${otpCode}</span>
          </div>
          <p style="font-size: 12px; color: #64748b;">This OTP code is valid for <strong>15 minutes</strong>. If you did not request this password reset, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 11px; color: #94a3b8; text-align: center;">ForgeFlow Manufacturing Execution System</p>
        </div>
      `,
      text: `Your ForgeFlow password reset OTP code is: ${otpCode}. This code is valid for 15 minutes.`
    };

    const info = await transporter.sendMail(mailOptions);

    console.log(`\n==================================================`);
    console.log(`📧 FORGEFLOW OTP EMAIL DISPATCHED SUCCESSFULLY`);
    console.log(`   Recipient: ${toEmail}`);
    console.log(`   Message ID: ${info.messageId}`);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`   Live Preview Email URL: ${previewUrl}`);
    }
    console.log(`==================================================\n`);

    return true;

  } catch (error) {
    console.error(`💥 Failed to send email via SMTP to ${toEmail}:`, error.message);
    // Console fallback log
    console.log(`\n==================================================`);
    console.log(`📧 FORGEFLOW PASSWORD RESET OTP FALLBACK`);
    console.log(`   Recipient: ${toEmail}`);
    console.log(`   OTP Code:  [ ${otpCode} ] (Valid for 15 minutes)`);
    console.log(`==================================================\n`);
    return true;
  }
};

module.exports = {
  generateOtp,
  sendOtpEmail
};
