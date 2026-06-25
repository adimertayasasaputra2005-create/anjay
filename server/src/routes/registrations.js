import express from 'express';
import { parse as json2csv } from 'json2csv';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { generateBarcodeToken } from '../utils/token.js';
import { generateQrBuffer, generateQrDataUrl } from '../services/qrService.js';
import { sendTicketEmail } from '../services/emailService.js';
import { sendTicketWhatsapp } from '../services/whatsappService.js';

const router = express.Router();

async function dispatchTicket(registration, user, event) {
  const qrBuffer = await generateQrBuffer(registration.barcodeToken);
  const qrDataUrl = await generateQrDataUrl(registration.barcodeToken);

  const results = await Promise.allSettled([
    sendTicketEmail({ to: user.email, name: user.name, event, qrBuffer }),
    sendTicketWhatsapp({ phone: user.phone, name: user.name, event, qrDataUrl }),
  ]);

  await prisma.registration.update({
    where: { id: registration.id },
    data: {
      barcodeSentEmail: results[0].status === 'fulfilled',
      barcodeSentWhatsapp: results[1].status === 'fulfilled',
    },
  });
}

// Customer: register to an event (self-service, requires login)
router.post('/', requireAuth, requireRole('customer'), async (req, res) => {
  const { eventId } = req.body;
  const event = await prisma.event.findUnique({ where: { id: Number(eventId) } });
  if (!event || event.status !== 'published') return res.status(404).json({ error: 'Event tidak tersedia' });

  const existing = await prisma.registration.findUnique({
    where: { userId_eventId: { userId: req.user.id, eventId: event.id } },
  });
  if (existing) return res.status(409).json({ error: 'Kamu sudah terdaftar di event ini' });

  const registeredCount = await prisma.registration.count({ where: { eventId: event.id, status: 'registered' } });
  if (registeredCount >= event.capacity) return res.status(409).json({ error: 'Kuota event sudah penuh' });

  let token = generateBarcodeToken(event.id);
  while (await prisma.registration.findUnique({ where: { barcodeToken: token } })) {
    token = generateBarcodeToken(event.id);
  }

  const registration = await prisma.registration.create({
    data: { userId: req.user.id, eventId: event.id, barcodeToken: token },
  });

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  dispatchTicket(registration, user, event).catch((e) => console.error('Gagal kirim tiket:', e));

  const qrDataUrl = await generateQrDataUrl(token);
  res.status(201).json({ registration, qrDataUrl, event });
});

// Customer: my registrations (dashboard)
router.get('/me', requireAuth, requireRole('customer'), async (req, res) => {
  const regs = await prisma.registration.findMany({
    where: { userId: req.user.id },
    include: { event: true, checkin: true },
    orderBy: { registeredAt: 'desc' },
  });
  const withQr = await Promise.all(
    regs.map(async (r) => ({ ...r, qrDataUrl: await generateQrDataUrl(r.barcodeToken) }))
  );
  res.json(withQr);
});

// Customer: resend ticket
router.post('/:id/resend', requireAuth, async (req, res) => {
  const registration = await prisma.registration.findUnique({
    where: { id: Number(req.params.id) },
    include: { event: true, user: true },
  });
  if (!registration) return res.status(404).json({ error: 'Pendaftaran tidak ditemukan' });
  if (req.user.role === 'customer' && registration.userId !== req.user.id) {
    return res.status(403).json({ error: 'Akses ditolak' });
  }
  await dispatchTicket(registration, registration.user, registration.event);
  res.json({ ok: true });
});

// Customer: cancel
router.post('/:id/cancel', requireAuth, requireRole('customer'), async (req, res) => {
  const registration = await prisma.registration.findUnique({ where: { id: Number(req.params.id) } });
  if (!registration || registration.userId !== req.user.id) return res.status(404).json({ error: 'Tidak ditemukan' });
  await prisma.registration.update({ where: { id: registration.id }, data: { status: 'cancelled' } });
  res.json({ ok: true });
});

// Admin: list registrations (filter by event/status/search)
router.get('/', requireAuth, requireRole('admin'), async (req, res) => {
  const { eventId, status, q } = req.query;
  const where = {
    ...(eventId && { eventId: Number(eventId) }),
    ...(status && { status }),
    ...(q && {
      user: {
        OR: [
          { name: { contains: String(q) } },
          { email: { contains: String(q) } },
          { phone: { contains: String(q) } },
        ],
      },
    }),
  };
  const regs = await prisma.registration.findMany({
    where,
    include: { user: true, event: true, checkin: true },
    orderBy: { registeredAt: 'desc' },
  });
  res.json(regs);
});

// Admin: bulk send tickets for an event
router.post('/bulk-send/:eventId', requireAuth, requireRole('admin'), async (req, res) => {
  const eventId = Number(req.params.eventId);
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return res.status(404).json({ error: 'Event tidak ditemukan' });
  const regs = await prisma.registration.findMany({ where: { eventId, status: 'registered' }, include: { user: true } });
  await Promise.allSettled(regs.map((r) => dispatchTicket(r, r.user, event)));
  res.json({ ok: true, count: regs.length });
});

// Admin: export CSV
router.get('/export/:eventId', requireAuth, requireRole('admin'), async (req, res) => {
  const eventId = Number(req.params.eventId);
  const regs = await prisma.registration.findMany({
    where: { eventId },
    include: { user: true, checkin: true },
    orderBy: { registeredAt: 'asc' },
  });
  const rows = regs.map((r) => ({
    nama: r.user.name,
    email: r.user.email,
    whatsapp: r.user.phone,
    alamat: r.user.address,
    status: r.status,
    barcode_terkirim_email: r.barcodeSentEmail,
    barcode_terkirim_wa: r.barcodeSentWhatsapp,
    sudah_checkin: !!r.checkin,
    waktu_checkin: r.checkin?.checkedInAt?.toISOString() ?? '',
  }));
  const csv = json2csv(rows.length ? rows : [{ info: 'Belum ada pendaftar' }]);
  res.header('Content-Type', 'text/csv');
  res.attachment(`pendaftar-event-${eventId}.csv`);
  res.send(csv);
});

export default router;
