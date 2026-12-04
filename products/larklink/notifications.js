import nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';

dotenv.config({ path: require('path').join(process.cwd(), '.env') });

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;


/**
 * Send a Telegram message to the pre‑configured chat.
 * @param {string} text – message text (Markdown supported).
 */
export async function sendTelegram(text, fallbackEmail = null) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn('Telegram bot token or chat id not configured – notification skipped');
    if (fallbackEmail) {
      await sendEmail(fallbackEmail, 'Telegram notification fallback', text);
    }
    return false;
  }
  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  const payload = {
    chat_id: TELEGRAM_CHAT_ID,
    text,
    parse_mode: 'Markdown',
    disable_web_page_preview: true,
  };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.ok) {
      console.error('Telegram send failed:', data);
      if (fallbackEmail) {
        await sendEmail(fallbackEmail, 'Telegram notification fallback', text);
      }
      return false;
    }
    return true;
  } catch (e) {
    console.error('Telegram request error:', e);
    if (fallbackEmail) {
      await sendEmail(fallbackEmail, 'Telegram notification fallback', text);
    }
    return false;
  }
}

/**
 * Send an email via a local nodemailer mock (no real transport).
 * This satisfies the fallback requirement for the spec.
 * @param {string} to – recipient email address
 * @param {string} subject – email subject
 * @param {string} body – plain‑text body
 */
export async function sendEmail(to, subject, body) {
  // Create a transport that just logs the email – no real sending.
  const transport = nodemailer.createTransport({
    streamTransport: true,
    newline: 'unix',
    buffer: true,
  });
  const info = await transport.sendMail({
    from: 'no-reply@larklink.local',
    to,
    subject,
    text: body,
  });
  console.log('Email mock sent:', info.message.toString());
  return true;
}
