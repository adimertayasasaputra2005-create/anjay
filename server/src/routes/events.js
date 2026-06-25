import express from 'express';
import { prisma } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public: list published events (landing page, countdown)
router.get('/public', async (req, res) => {
  const events = await prisma.event.findMany({
    where: { status: 'published' },
    orderBy: { eventDate: 'asc' },
    include: { _count: { select: { registrations: true } } },
  });
  res.json(
    events.map((e) => ({
      ...e,
      registered: e._count.registrations,
      remaining: Math.max(e.capacity - e._count.registrations, 0),
    }))
  );
});

router.get('/public/:id', async (req, res) => {
  const event = await prisma.event.findUnique({
    where: { id: Number(req.params.id) },
    include: { _count: { select: { registrations: true } } },
  });
  if (!event || event.status !== 'published') return res.status(404).json({ error: 'Event tidak ditemukan' });
  res.json({ ...event, registered: event._count.registrations, remaining: Math.max(event.capacity - event._count.registrations, 0) });
});

// Admin CRUD
router.get('/', requireAuth, requireRole('admin'), async (req, res) => {
  const events = await prisma.event.findMany({
    orderBy: { eventDate: 'desc' },
    include: { _count: { select: { registrations: true } } },
  });
  res.json(events);
});

router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  const { title, description, eventDate, startTime, endTime, location, mapsUrl, capacity, status, posterUrl } = req.body;
  if (!title || !eventDate || !startTime || !location || !capacity) {
    return res.status(400).json({ error: 'Field wajib: title, eventDate, startTime, location, capacity' });
  }
  const event = await prisma.event.create({
    data: {
      title,
      description,
      eventDate: new Date(eventDate),
      startTime,
      endTime,
      location,
      mapsUrl,
      capacity: Number(capacity),
      status: status || 'draft',
      posterUrl,
    },
  });
  res.status(201).json(event);
});

router.put('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { title, description, eventDate, startTime, endTime, location, mapsUrl, capacity, status, posterUrl } = req.body;
  const event = await prisma.event.update({
    where: { id: Number(req.params.id) },
    data: {
      ...(title && { title }),
      ...(description !== undefined && { description }),
      ...(eventDate && { eventDate: new Date(eventDate) }),
      ...(startTime && { startTime }),
      ...(endTime !== undefined && { endTime }),
      ...(location && { location }),
      ...(mapsUrl !== undefined && { mapsUrl }),
      ...(capacity && { capacity: Number(capacity) }),
      ...(status && { status }),
      ...(posterUrl !== undefined && { posterUrl }),
    },
  });
  res.json(event);
});

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  await prisma.registration.deleteMany({ where: { eventId: Number(req.params.id) } });
  await prisma.event.delete({ where: { id: Number(req.params.id) } });
  res.json({ ok: true });
});

router.get('/:id/stats', requireAuth, requireRole('admin'), async (req, res) => {
  const eventId = Number(req.params.id);
  const totalRegistered = await prisma.registration.count({ where: { eventId, status: 'registered' } });
  const totalCheckedIn = await prisma.checkin.count({ where: { registration: { eventId } } });
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  res.json({
    totalRegistered,
    totalCheckedIn,
    remaining: totalRegistered - totalCheckedIn,
    capacity: event?.capacity ?? 0,
    fillRate: event ? Math.round((totalRegistered / event.capacity) * 100) : 0,
  });
});

export default router;
