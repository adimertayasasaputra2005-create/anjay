import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import Navbar from '../../components/Navbar';
import Countdown from '../../components/Countdown';

export default function Dashboard() {
  const [registrations, setRegistrations] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [message, setMessage] = useState('');

  async function load() {
    const [regsRes, eventsRes] = await Promise.all([
      api.get('/registrations/me'),
      api.get('/events/public'),
    ]);
    setRegistrations(regsRes.data);
    const myEventIds = new Set(regsRes.data.map((r) => r.eventId));
    setUpcoming(eventsRes.data.filter((e) => !myEventIds.has(e.id)));
  }

  useEffect(() => {
    load();
  }, []);

  async function resend(id) {
    await api.post(`/registrations/${id}/resend`);
    setMessage('Barcode dikirim ulang ke email & WhatsApp.');
    setTimeout(() => setMessage(''), 3000);
  }

  const active = registrations.filter((r) => r.status === 'registered');

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl text-gold font-display mb-6">Dashboard Tamu</h1>
        {message && <p className="text-green-400 mb-4">{message}</p>}

        <h2 className="text-xl text-gold mb-3">Tiket Saya</h2>
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          {active.map((r) => (
            <div key={r.id} className="card p-6 text-center">
              <h3 className="font-semibold mb-1">{r.event.title}</h3>
              <p className="text-sm opacity-70 mb-2">
                {new Date(r.event.eventDate).toLocaleDateString('id-ID')} · {r.event.startTime}
              </p>
              <img src={r.qrDataUrl} alt="QR" className="mx-auto bg-white p-2 rounded-lg w-40 h-40 mb-3" />
              <p className={r.checkin ? 'text-green-400' : 'text-yellow-400'}>
                {r.checkin ? `Sudah Check-in (${new Date(r.checkin.checkedInAt).toLocaleTimeString('id-ID')})` : 'Belum Check-in'}
              </p>
              <button onClick={() => resend(r.id)} className="btn-gold mt-3 text-sm">Kirim Ulang Barcode</button>
            </div>
          ))}
          {active.length === 0 && <p className="opacity-60">Belum ada tiket aktif.</p>}
        </div>

        <h2 className="text-xl text-gold mb-3">Villa Party Berikutnya</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          {upcoming.map((e) => (
            <div key={e.id} className="card p-4">
              <h3 className="font-semibold">{e.title}</h3>
              <p className="text-sm opacity-70">{new Date(e.eventDate).toLocaleDateString('id-ID')} · {e.startTime}</p>
              <Countdown targetDate={`${e.eventDate}T${e.startTime}`} />
              <Link to="/register" state={{ eventId: e.id }} className="btn-gold mt-3 inline-block text-sm">Daftar</Link>
            </div>
          ))}
          {upcoming.length === 0 && <p className="opacity-60">Tidak ada event baru saat ini.</p>}
        </div>

        <h2 className="text-xl text-gold mb-3">Riwayat</h2>
        <div className="card p-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left opacity-70">
                <th>Event</th><th>Tanggal</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((r) => (
                <tr key={r.id} className="border-t border-gold/10">
                  <td>{r.event.title}</td>
                  <td>{new Date(r.event.eventDate).toLocaleDateString('id-ID')}</td>
                  <td>{r.status === 'cancelled' ? 'Dibatalkan' : r.checkin ? 'Hadir' : 'Terdaftar'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
