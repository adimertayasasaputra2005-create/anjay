import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api';
import Navbar from '../../components/Navbar';

export default function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    api.get(`/events/public/${id}`).then(({ data }) => setEvent(data));
  }, [id]);

  if (!event) return <div className="p-10 text-center">Memuat...</div>;

  return (
    <div>
      <Navbar />
      <div className="max-w-2xl mx-auto p-6 card mt-8">
        <h1 className="text-3xl text-gold font-display mb-2">{event.title}</h1>
        <p className="opacity-80 mb-4">{event.description}</p>
        <p>📅 {new Date(event.eventDate).toLocaleDateString('id-ID')} · {event.startTime}{event.endTime ? ` - ${event.endTime}` : ''}</p>
        <p>📍 {event.location} {event.mapsUrl && <a href={event.mapsUrl} target="_blank" className="text-gold underline">(Maps)</a>}</p>
        <p className="mb-6">🎟️ Sisa kuota: {event.remaining} / {event.capacity}</p>
        <Link to="/register" state={{ eventId: event.id }} className="btn-gold">Daftar Event Ini</Link>
      </div>
    </div>
  );
}
