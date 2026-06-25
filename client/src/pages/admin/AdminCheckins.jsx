import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import AdminLayout from '../../components/AdminLayout';

const POLL_MS = 4000;

export default function AdminCheckins() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [q, setQ] = useState('');
  const [checkins, setCheckins] = useState([]);
  const [capacity, setCapacity] = useState(null);

  useEffect(() => {
    api.get('/events').then(({ data }) => setEvents(data));
  }, []);

  useEffect(() => {
    if (!eventId) return setCapacity(null);
    const ev = events.find((e) => String(e.id) === String(eventId));
    setCapacity(ev?.capacity ?? null);
  }, [eventId, events]);

  async function load() {
    const { data } = await api.get('/checkins', { params: { eventId: eventId || undefined, q: q || undefined } });
    setCheckins(data);
  }

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_MS);
    return () => clearInterval(id);
  }, [eventId, q]);

  function exportCsv() {
    window.open(`/api/checkins/export${eventId ? `?eventId=${eventId}` : ''}`, '_blank');
  }

  return (
    <AdminLayout>
      <h1 className="text-3xl text-gold font-display mb-2">List Check-in Real-time</h1>
      <p className="text-gold text-xl mb-6">
        Sudah hadir: {checkins.length}{capacity ? ` / ${capacity}` : ''}
      </p>

      <div className="flex flex-wrap gap-3 mb-6">
        <select className="input-dark max-w-xs" value={eventId} onChange={(e) => setEventId(e.target.value)}>
          <option value="">Semua Event</option>
          {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
        <input className="input-dark max-w-xs" placeholder="Cari nama/email" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={exportCsv} className="btn-gold text-sm">Export CSV</button>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left opacity-70">
              <th>Nama</th><th>Email</th><th>WA</th><th>Event</th><th>Tanggal</th><th>Jam (WIB)</th><th>Oleh</th>
            </tr>
          </thead>
          <tbody>
            {checkins.map((c) => (
              <tr key={c.id} className="border-t border-gold/10">
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
                <td>{c.event}</td>
                <td>{new Date(c.checkedInAt).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' })}</td>
                <td>{new Date(c.checkedInAt).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })}</td>
                <td>{c.checkedInBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {checkins.length === 0 && <p className="opacity-60 p-4">Belum ada yang check-in.</p>}
      </div>
    </AdminLayout>
  );
}
