import express from 'express';
import { parse as json2csv } from 'json2csv';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

async function processScan(req, res) {
  const { token, eventId } = req.body;
  if (!token) return res.status(400).json({ result: 'invalid', message: 'Token kosong' });

  const registration = await prisma.registration.findUnique({
    where: { barcodeToken: token },
    include: { user: true, event: true, checkin: true },
  });

  if (!registration || registration.status !== 'registered') {
    return res.status(404).json({ result: 'invalid', message: 'Barcode tidak valid atau tidak terdaftar' });
  }
  if (eventId && registration.eventId !== Number(eventId)) {
    return res.status(409).json({ result: 'invalid', message: 'Barcode ini bukan untuk event ini' });
  }
  if (registration.checkin) {
    return res.status(409).json({
      result: 'duplicate',
      message: `Sudah check-in pada ${registration.checkin.checkedInAt.toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })}`,
      guest: { name: registration.user.name, email: registration.user.email },
      checkedInAt: registration.checkin.checkedInAt,
    });
  }

  const checkin = await prisma.checkin.create({
    data: { registrationId: registration.id, checkedInById: req.user.id },
  });

  res.json({
    result: 'valid',
    message: 'Check-in berhasil',
    guest: { name: registration.user.name, email: registration.user.email, phone: registration.user.phone },
    event: registration.event.title,
    checkedInAt: checkin.checkedInAt,
  });
}

// Admin: scan/validate a barcode token and check the guest in.
router.post('/scan', requireAuth, requireRole('admin'), processScan);

// Admin: manual check-in (fallback if camera fails)
router.post('/manual', requireAuth, requireRole('admin'), (req, res) => {
  req.body.token = req.body.token?.trim();
  return processScan(req, res);
});

// Admin: real-time check-in list (poll this endpoint)
router.get('/', requireAuth, requireRole('admin'), async (req, res) => {
  const { eventId, q } = req.query;
  const checkins = await prisma.checkin.findMany({
    where: {
      ...(eventId && { registration: { eventId: Number(eventId) } }),
      ...(q && {
        registration: {
          user: {
            OR: [{ name: { contains: String(q) } }, { email: { contains: String(q) } }],
          },
        },
      }),
    },
    include: { registration: { include: { user: true, event: true } }, checkedInBy: true },
    orderBy: { checkedInAt: 'desc' },
  });
  res.json(
    checkins.map((c) => ({
      id: c.id,
      name: c.registration.user.name,
      email: c.registration.user.email,
      phone: c.registration.user.phone,
      event: c.registration.event.title,
      eventId: c.registration.eventId,
      checkedInAt: c.checkedInAt,
      checkedInBy: c.checkedInBy.name,
    }))
  );
});

router.get('/export', requireAuth, requireRole('admin'), async (req, res) => {
  const { eventId } = req.query;
  const checkins = await prisma.checkin.findMany({
    where: eventId ? { registration: { eventId: Number(eventId) } } : {},
    include: { registration: { include: { user: true, event: true } } },
    orderBy: { checkedInAt: 'asc' },
  });
  const rows = checkins.map((c) => ({
    nama: c.registration.user.name,
    email: c.registration.user.email,
    whatsapp: c.registration.user.phone,
    event: c.registration.event.title,
    tanggal_checkin: c.checkedInAt.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' }),
    jam_checkin: c.checkedInAt.toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' }),
  }));
  const csv = json2csv(rows.length ? rows : [{ info: 'Belum ada yang check-in' }]);
  res.header('Content-Type', 'text/csv');
  res.attachment('checkins.csv');
  res.send(csv);
});

export default router;
