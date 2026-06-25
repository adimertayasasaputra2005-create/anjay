import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import AdminLayout from '../../components/AdminLayout';

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    api.get('/events').then(async ({ data }) => {
      setEvents(data);
      const results = await Promise.all(data.map((e) => api.get(`/events/${e.id}/stats`)));
      const map = {};
      data.forEach((e, i) => (map[e.id] = results[i].data));
      setStats(map);
    });
  }, []);

  const active = events.filter((e) => e.status === 'published');

  return (
    <AdminLayout>
      <h1 className="text-3xl text-gold font-display mb-6">Ringkasan</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {events.map((e) => (
          <div key={e.id} className="card p-5">
            <h3 className="font-semibold mb-1">{e.title}</h3>
            <p className="text-xs uppercase opacity-60 mb-3">{e.status}</p>
            <p className="text-sm">Pendaftar: {stats[e.id]?.totalRegistered ?? '-'}</p>
            <p className="text-sm">Check-in: {stats[e.id]?.totalCheckedIn ?? '-'}</p>
            <p className="text-sm mb-2">Belum hadir: {stats[e.id]?.remaining ?? '-'}</p>
            <div className="w-full bg-black/30 rounded-full h-2">
              <div className="bg-gold h-2 rounded-full" style={{ width: `${stats[e.id]?.fillRate ?? 0}%` }} />
            </div>
            <p className="text-xs mt-1 opacity-60">{stats[e.id]?.fillRate ?? 0}% kuota terisi</p>
          </div>
        ))}
      </div>
      {active.length === 0 && <p className="opacity-60 mt-4">Tidak ada event aktif.</p>}
    </AdminLayout>
  );
}
