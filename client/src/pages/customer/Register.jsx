import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';

export default function Register() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState(location.state?.eventId || '');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/events/public').then(({ data }) => setEvents(data));
  }, []);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [loading, user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/registrations', { eventId });
      navigate('/register/success', { state: data });
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal mendaftar event');
    }
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-md mx-auto card p-8 mt-10">
        <h1 className="text-2xl text-gold font-display mb-2">Daftar Villa Party</h1>
        <p className="text-sm opacity-70 mb-6">Pilih event, barcode unikmu akan dikirim ke email & WhatsApp.</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <select className="input-dark" value={eventId} onChange={(e) => setEventId(e.target.value)} required>
            <option value="">-- Pilih Event --</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} ({e.remaining} kuota tersisa)
              </option>
            ))}
          </select>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button className="btn-gold" type="submit">Konfirmasi Pendaftaran</button>
        </form>
      </div>
    </div>
  );
}
