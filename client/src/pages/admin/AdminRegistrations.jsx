import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import AdminLayout from '../../components/AdminLayout';

export default function AdminRegistrations() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [q, setQ] = useState('');
  const [regs, setRegs] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/events').then(({ data }) => setEvents(data));
  }, []);

  async function load() {
    const { data } = await api.get('/registrations', { params: { eventId: eventId || undefined, q: q || undefined } });
    setRegs(data);
  }

  useEffect(() => {
    load();
  }, [eventId, q]);

  async function resend(id) {
    await api.post(`/registrations/${id}/resend`);
    setMessage('Barcode dikirim ulang.');
    setTimeout(() => setMessage(''), 2500);
  }

  async function bulkSend() {
    if (!eventId) return setMessage('Pilih event dulu untuk bulk send.');
    const { data } = await api.post(`/registrations/bulk-send/${eventId}`);
    setMessage(`Barcode dikirim ke ${data.count} pendaftar.`);
    setTimeout(() => setMessage(''), 3000);
  }

  function exportCsv() {
    if (!eventId) return setMessage('Pilih event dulu untuk export.');
    window.open(`/api/registrations/export/${eventId}`, '_blank');
  }

  return (
    <AdminLayout>
      <h1 className="text-3xl text-gold font-display mb-6">Pendaftar</h1>
      {message && <p className="text-green-400 mb-4">{message}</p>}

      <div className="flex flex-wrap gap-3 mb-6">
        <select className="input-dark max-w-xs" value={eventId} onChange={(e) => setEventId(e.target.value)}>
          <option value="">Semua Event</option>
          {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
        <input className="input-dark max-w-xs" placeholder="Cari nama/email/WA" value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={bulkSend} className="btn-gold text-sm">Kirim Massal</button>
        <button onClick={exportCsv} className="btn-gold text-sm">Export CSV</button>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left opacity-70">
              <th>Nama</th><th>Email</th><th>WA</th><th>Event</th><th>Email Sent</th><th>WA Sent</th><th>Check-in</th><th></th>
            </tr>
          </thead>
          <tbody>
            {regs.map((r) => (
              <tr key={r.id} className="border-t border-gold/10">
                <td>{r.user.name}</td>
                <td>{r.user.email}</td>
                <td>{r.user.phone}</td>
                <td>{r.event.title}</td>
                <td>{r.barcodeSentEmail ? '✅' : '❌'}</td>
                <td>{r.barcodeSentWhatsapp ? '✅' : '❌'}</td>
                <td>{r.checkin ? '✅ ' + new Date(r.checkin.checkedInAt).toLocaleTimeString('id-ID') : '-'}</td>
                <td><button onClick={() => resend(r.id)} className="text-gold underline">Kirim Ulang</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
