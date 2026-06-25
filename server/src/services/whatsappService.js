import fetch from 'node-fetch';

// notificationService abstraction for WhatsApp: swap WA_PROVIDER in .env
// without touching call sites (sendTicketWhatsapp is the single entry point).
export async function sendTicketWhatsapp({ phone, name, event, qrDataUrl }) {
  const provider = (process.env.WA_PROVIDER || 'none').toLowerCase();
  const message =
    `Halo ${name}! Tiketmu untuk *${event.title}* sudah jadi.\n` +
    `Tanggal: ${new Date(event.eventDate).toLocaleDateString('id-ID')} ${event.startTime}\n` +
    `Lokasi: ${event.location}\n` +
    `Tunjukkan QR code (lihat email/dashboard) di pintu masuk villa. Sampai jumpa!`;

  switch (provider) {
    case 'fonnte':
      return fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: { Authorization: process.env.WA_API_TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: phone, message, url: qrDataUrl }),
      });
    case 'wablas':
      return fetch(`${process.env.WA_API_URL}/api/send-message`, {
        method: 'POST',
        headers: { Authorization: process.env.WA_API_TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, message }),
      });
    case 'watzap':
      return fetch('https://api.watzap.id/v1/send_message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: process.env.WA_API_TOKEN, phone_no: phone, message }),
      });
    case 'twilio': {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      return fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          From: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
          To: `whatsapp:${phone}`,
          Body: message,
        }),
      });
    }
    case 'meta':
      return fetch(`https://graph.facebook.com/v19.0/${process.env.META_WA_PHONE_NUMBER_ID}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.META_WA_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phone,
          type: 'text',
          text: { body: message },
        }),
      });
    default:
      console.warn(`[whatsapp] WA_PROVIDER belum dikonfigurasi, melewati pengiriman ke ${phone}`);
      return { skipped: true };
  }
}
