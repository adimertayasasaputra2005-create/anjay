import nodemailer from 'nodemailer';

let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

export async function sendTicketEmail({ to, name, event, qrBuffer }) {
  if (!process.env.SMTP_HOST) {
    console.warn(`[email] SMTP belum dikonfigurasi, melewati pengiriman ke ${to}`);
    return { skipped: true };
  }
  const html = `
    <div style="font-family:sans-serif;background:#0b0b0f;color:#f5e6c8;padding:24px">
      <h1 style="color:#d4af37">Forheim Society Party</h1>
      <p>Halo ${name},</p>
      <p>Pendaftaranmu untuk <strong>${event.title}</strong> berhasil!</p>
      <p>Tanggal: ${new Date(event.eventDate).toLocaleDateString('id-ID')} ${event.startTime}<br/>
      Lokasi: ${event.location}</p>
      <p>Tunjukkan QR Code berikut di pintu masuk:</p>
      <img src="cid:ticketqr" alt="QR Tiket" style="width:240px;height:240px" />
      <p style="opacity:.7">Jangan bagikan QR ini ke orang lain — satu QR hanya berlaku untuk satu orang.</p>
    </div>`;

  return getTransporter().sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: `Tiket Kamu - ${event.title} | Forheim Society Party`,
    html,
    attachments: [{ filename: 'ticket-qr.png', content: qrBuffer, cid: 'ticketqr' }],
  });
}
