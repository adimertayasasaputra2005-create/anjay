import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import Navbar from '../../components/Navbar';
import Countdown from '../../components/Countdown';

export default function Landing() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get('/events/public').then(({ data }) => setEvents(data));
  }, []);

  const next = events[0];

  return (
    <div>
      <Navbar />
      <header className="px-6 py-16 text-center">
        <h1 className="font-display text-4xl md:text-6xl text-gold mb-4">Forheim Society Party</h1>
        <p className="opacity-80 max-w-xl mx-auto mb-8">
          Villa party paling eksklusif. Daftar sekarang, dapatkan tiket QR pribadimu, dan rasakan malam yang tak terlupakan.
        </p>
        {next && (
          <div className="flex flex-col items-center gap-4">
            <p className="text-sm uppercase tracking-widest opacity-70">Villa party berikutnya dalam</p>
            <Countdown targetDate={`${next.eventDate}T${next.startTime}`} />
            <Link to="/register" className="btn-gold mt-4 inline-block">Daftar Sekarang</Link>
          </div>
        )}
        {!next && <p className="opacity-60">Belum ada event yang dipublikasikan.</p>}
      </header>

      <section className="px-6 py-10 max-w-5xl mx-auto">
        <h2 className="text-2xl text-gold mb-6">Jadwal Villa Party</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {events.map((e) => (
            <div key={e.id} className="card p-6">
              <h3 className="text-xl font-semibold mb-1">{e.title}</h3>
              <p className="text-sm opacity-70 mb-2">{e.description}</p>
              <p className="text-sm">
                📅 {new Date(e.eventDate).toLocaleDateString('id-ID')} · {e.startTime}
                {e.endTime ? ` - ${e.endTime}` : ''}
              </p>
              <p className="text-sm">📍 {e.location}</p>
              <p className="text-sm mb-4">🎟️ Sisa kuota: {e.remaining} / {e.capacity}</p>
              <Link to={`/events/${e.id}`} className="btn-gold inline-block text-sm">Lihat Detail</Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
