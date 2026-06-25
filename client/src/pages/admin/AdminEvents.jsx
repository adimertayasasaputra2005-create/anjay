import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import AdminLayout from '../../components/AdminLayout';

const empty = { title: '', description: '', eventDate: '', startTime: '', endTime: '', location: '', mapsUrl: '', capacity: 100, status: 'draft' };

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);

  async function load() {
    const { data } = await api.get('/events');
    setEvents(data);
  }

  useEffect(() => {
    load();
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (editingId) {
      await api.put(`/events/${editingId}`, form);
    } else {
      await api.post('/events', form);
    }
    setForm(empty);
    setEditingId(null);
    load();
  }

  function startEdit(ev) {
    setEditingId(ev.id);
    setForm({
      ...ev,
      eventDate: ev.eventDate.slice(0, 10),
    });
  }

  async function remove(id) {
    if (!confirm('Hapus event ini? Semua pendaftar terkait juga akan terhapus.')) return;
    await api.delete(`/events/${id}`);
    load();
  }

  return (
    <AdminLayout>
      <h1 className="text-3xl text-gold font-display mb-6">Kelola Event</h1>

      <form onSubmit={handleSubmit} className="card p-6 mb-8 grid md:grid-cols-2 gap-4">
        <input className="input-dark" placeholder="Judul Event" value={form.title} onChange={(e) => update('title', e.target.value)} required />
        <input className="input-dark" placeholder="Lokasi Villa" value={form.location} onChange={(e) => update('location', e.target.value)} required />
        <input className="input-dark" type="date" value={form.eventDate} onChange={(e) => update('eventDate', e.target.value)} required />
        <input className="input-dark" type="time" value={form.startTime} onChange={(e) => update('startTime', e.target.value)} required />
        <input className="input-dark" type="time" value={form.endTime || ''} onChange={(e) => update('endTime', e.target.value)} placeholder="Jam selesai (opsional)" />
        <input className="input-dark" type="number" placeholder="Kuota" value={form.capacity} onChange={(e) => update('capacity', e.target.value)} required />
        <input className="input-dark" placeholder="Link Google Maps (opsional)" value={form.mapsUrl || ''} onChange={(e) => update('mapsUrl', e.target.value)} />
        <select className="input-dark" value={form.status} onChange={(e) => update('status', e.target.value)}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="finished">Selesai</option>
        </select>
        <textarea className="input-dark md:col-span-2" placeholder="Deskripsi" value={form.description || ''} onChange={(e) => update('description', e.target.value)} />
        <div className="md:col-span-2 flex gap-3">
          <button className="btn-gold" type="submit">{editingId ? 'Update Event' : 'Buat Event'}</button>
          {editingId && (
            <button type="button" className="text-sm opacity-70" onClick={() => { setEditingId(null); setForm(empty); }}>
              Batal Edit
            </button>
          )}
        </div>
      </form>

      <div className="card p-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left opacity-70">
              <th>Judul</th><th>Tanggal</th><th>Lokasi</th><th>Kuota</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-t border-gold/10">
                <td>{e.title}</td>
                <td>{new Date(e.eventDate).toLocaleDateString('id-ID')}</td>
                <td>{e.location}</td>
                <td>{e.capacity}</td>
                <td>{e.status}</td>
                <td className="flex gap-2 py-2">
                  <button onClick={() => startEdit(e)} className="text-gold underline">Edit</button>
                  <button onClick={() => remove(e.id)} className="text-red-400 underline">Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
