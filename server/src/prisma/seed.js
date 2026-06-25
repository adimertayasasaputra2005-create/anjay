import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { generateBarcodeToken } from '../utils/token.js';

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@forheimsociety.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';
  const adminName = process.env.SEED_ADMIN_NAME || 'Forheim Super Admin';

  const adminHash = await bcrypt.hash(adminPassword, 10);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { role: 'admin', name: adminName, email: adminEmail, passwordHash: adminHash },
  });
  console.log(`Admin siap: ${admin.email} / password: ${adminPassword}`);

  const customerHash = await bcrypt.hash('Customer123!', 10);
  const customer = await prisma.user.upsert({
    where: { email: 'tamu@demo.com' },
    update: {},
    create: {
      role: 'customer',
      name: 'Tamu Demo',
      email: 'tamu@demo.com',
      phone: '+6281234567890',
      address: 'Jl. Demo No. 1, Jakarta',
      passwordHash: customerHash,
    },
  });
  console.log('Customer demo: tamu@demo.com / Customer123!');

  const upcoming = new Date();
  upcoming.setDate(upcoming.getDate() + 14);

  const event = await prisma.event.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: 'Forheim Society Party — Sunset Villa Bash',
      description: 'Malam eksklusif di villa pribadi dengan DJ, kolam renang, dan rooftop bar.',
      eventDate: upcoming,
      startTime: '19:00',
      endTime: '02:00',
      location: 'Villa Forheim, Canggu, Bali',
      mapsUrl: 'https://maps.google.com',
      capacity: 150,
      status: 'published',
    },
  });
  console.log(`Event demo siap: ${event.title}`);

  const finishedEvent = await prisma.event.upsert({
    where: { id: 2 },
    update: {},
    create: {
      title: 'Forheim Society Party — New Year Edition',
      description: 'Edisi tahun baru yang sudah berlalu.',
      eventDate: new Date('2025-01-01'),
      startTime: '20:00',
      location: 'Villa Forheim, Ubud, Bali',
      capacity: 100,
      status: 'finished',
    },
  });

  const existingReg = await prisma.registration.findUnique({
    where: { userId_eventId: { userId: customer.id, eventId: event.id } },
  });
  if (!existingReg) {
    await prisma.registration.create({
      data: { userId: customer.id, eventId: event.id, barcodeToken: generateBarcodeToken(event.id) },
    });
    console.log('Pendaftaran demo dibuat untuk tamu demo.');
  }

  console.log('Seed selesai.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
