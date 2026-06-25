import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { api } from '../../lib/api';
import AdminLayout from '../../components/AdminLayout';

const SCANNER_ID = 'qr-scanner-region';

function beep(frequency) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.frequency.value = frequency;
    osc.connect(ctx.destination);
    osc.start();
    setTimeout(() => { osc.stop(); ctx.close(); }, 200);
  } catch { /* audio not supported */ }
}

export default function AdminScan() {
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [cameras, setCameras] = useState([]);
  const [cameraId, setCameraId] = useState('');
  const [result, setResult] = useState(null);
  const [manualToken, setManualToken] = useState('');
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);
  const busyRef = useRef(false);

  useEffect(() => {
    api.get('/events').then(({ data }) => setEvents(data.filter((e) => e.status === 'published')));
    Html5Qrcode.getCameras().then((cams) => {
      setCameras(cams);
      if (cams.length) setCameraId(cams[cams.length > 1 ? 1 : 0].id);
    }).catch(() => setCameras([]));
  }, []);

  async function processToken(token) {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      const { data } = await api.post('/checkins/scan', { token, eventId: eventId || undefined });
      setResult({ type: 'valid', data });
      beep(880);
    } catch (err) {
      const data = err.response?.data;
      setResult({ type: data?.result || 'invalid', data });
      beep(data?.result === 'duplicate' ? 440 : 220);
    } finally {
      setTimeout(() => { busyRef.current = false; }, 1500);
    }
  }

  async function startScanning() {
    if (!cameraId) return;
    const scanner = new Html5Qrcode(SCANNER_ID);
    scannerRef.current = scanner;
    setScanning(true);
    await scanner.start(
      cameraId,
      { fps: 10, qrbox: 250 },
      (decodedText) => processToken(decodedText),
      () => {}
    );
  }

  async function stopScanning() {
    if (scannerRef.current) {
      await scannerRef.current.stop();
      await scannerRef.current.clear();
      scannerRef.current = null;
    }
    setScanning(false);
  }

  async function handleManualSubmit(e) {
    e.preventDefault();
    if (!manualToken.trim()) return;
    await processToken(manualToken.trim());
    setManualToken('');
  }

  return (
    <AdminLayout>
      <h1 className="text-3xl text-gold font-display mb-6">Scan Check-in</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <select className="input-dark max-w-xs" value={eventId} onChange={(e) => setEventId(e.target.value)}>
          <option value="">Semua Event Published</option>
          {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
        <select className="input-dark max-w-xs" value={cameraId} onChange={(e) => setCameraId(e.target.value)} disabled={scanning}>
          {cameras.map((c) => <option key={c.id} value={c.id}>{c.label || c.id}</option>)}
        </select>
        {!scanning ? (
          <button onClick={startScanning} className="btn-gold">Mulai Scan</button>
        ) : (
          <button onClick={stopScanning} className="btn-gold">Berhenti</button>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div id={SCANNER_ID} className="card overflow-hidden" style={{ minHeight: 300 }} />
          <form onSubmit={handleManualSubmit} className="flex gap-2 mt-4">
            <input className="input-dark" placeholder="Input manual kode barcode" value={manualToken} onChange={(e) => setManualToken(e.target.value)} />
            <button className="btn-gold" type="submit">Cek</button>
          </form>
        </div>

        <div>
          {!result && <p className="opacity-60">Arahkan kamera ke QR tamu untuk memulai check-in.</p>}
          {result?.type === 'valid' && (
            <div className="card p-6 border-2 border-green-500 bg-green-500/10">
              <p className="text-3xl mb-2">✅</p>
              <h3 className="text-xl font-semibold">{result.data.guest.name}</h3>
              <p className="text-sm opacity-80">{result.data.guest.email}</p>
              <p className="text-sm mt-2">Check-in: {new Date(result.data.checkedInAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB</p>
            </div>
          )}
          {result?.type === 'duplicate' && (
            <div className="card p-6 border-2 border-yellow-500 bg-yellow-500/10">
              <p className="text-3xl mb-2">⚠️</p>
              <h3 className="text-xl font-semibold">{result.data.guest?.name}</h3>
              <p className="text-sm">{result.data.message}</p>
            </div>
          )}
          {result?.type === 'invalid' && (
            <div className="card p-6 border-2 border-red-500 bg-red-500/10">
              <p className="text-3xl mb-2">❌</p>
              <p className="text-sm">{result.data?.message || 'Barcode tidak valid'}</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
