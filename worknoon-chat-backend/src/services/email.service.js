import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let transporter = null;

function getTransporter() {
  if (!env.NOTIFY_EMAIL_ENABLED || !env.SMTP_HOST) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ?? 587,
      secure: (env.SMTP_PORT ?? 587) === 465,
      auth:
        env.SMTP_USER && env.SMTP_PASS
          ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
          : undefined,
    });
  }

  return transporter;
}

export async function sendNotificationEmail({ to, subject, text, html }) {
  const transport = getTransporter();
  if (!transport) return false;

  try {
    await transport.sendMail({
      from: env.SMTP_FROM ?? env.SMTP_USER ?? 'noreply@worknoon.com',
      to,
      subject,
      text,
      html,
    });
    return true;
  } catch (err) {
    logger.error({ err, to }, 'Failed to send notification email');
    return false;
  }
}

export function isEmailEnabled() {
  return env.NOTIFY_EMAIL_ENABLED && Boolean(env.SMTP_HOST);
}
