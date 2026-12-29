const nodemailer = require('nodemailer');

/**
 * Send a password reset email when SMTP credentials are configured.
 * Outside production, safely logs the reset link if SMTP is unconfigured.
 */
const sendResetEmail = async ({ to, name, resetUrl }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: SMTP_SECURE === 'true',
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: SMTP_FROM || `SYNAPSE <${SMTP_USER}>`,
      to,
      subject: 'SYNAPSE Password Reset Request',
      text: `Hello ${name || 'User'},\n\nReset your SYNAPSE password using this link (valid for 15 minutes):\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
      html: `<p>Hello ${name || 'User'},</p><p>Click the link below to reset your SYNAPSE password (valid for 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
    });
    return { delivered: true, transport: 'smtp' };
  }

  if (process.env.NODE_ENV !== 'production') {
    console.info(`[Auth Dev Email] Password reset URL for ${to}: ${resetUrl}`);
  } else {
    console.warn(`[Auth] SMTP not configured; password reset email could not be sent to ${to}`);
  }

  return { delivered: false, transport: 'none' };
};

module.exports = { sendResetEmail };
