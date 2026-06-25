import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { prisma } from '../db.js';
import { signToken } from '../utils/jwt.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan login. Coba lagi nanti.' },
});

const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function publicUser(u) {
  return { id: u.id, role: u.role, name: u.name, email: u.email, phone: u.phone, address: u.address };
}

// Customer self-registration (account only — event registration is separate)
router.post('/customer/register', async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (!name || !email || !password || !phone) {
    return res.status(400).json({ error: 'Nama, email, password, dan WhatsApp wajib diisi' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?[0-9]{8,15}$/;
  if (!emailRegex.test(email)) return res.status(400).json({ error: 'Format email tidak valid' });
  if (!phoneRegex.test(phone)) return res.status(400).json({ error: 'Format nomor WhatsApp tidak valid' });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'Email sudah terdaftar' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, phone, address, passwordHash, role: 'customer' },
  });

  const token = signToken({ id: user.id, role: user.role, name: user.name });
  res.cookie('token', token, cookieOpts);
  res.status(201).json({ user: publicUser(user), token });
});

router.post('/customer/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.role !== 'customer') return res.status(401).json({ error: 'Email atau password salah' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Email atau password salah' });

  const token = signToken({ id: user.id, role: user.role, name: user.name });
  res.cookie('token', token, cookieOpts);
  res.json({ user: publicUser(user), token });
});

router.post('/admin/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.role !== 'admin') return res.status(401).json({ error: 'Kredensial admin salah' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Kredensial admin salah' });

  const token = signToken({ id: user.id, role: user.role, name: user.name });
  res.cookie('token', token, cookieOpts);
  res.json({ user: publicUser(user), token });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
  res.json({ user: publicUser(user) });
});

router.put('/me', requireAuth, async (req, res) => {
  const { name, address, phone } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name, address, phone },
  });
  res.json({ user: publicUser(user) });
});

export default router;
