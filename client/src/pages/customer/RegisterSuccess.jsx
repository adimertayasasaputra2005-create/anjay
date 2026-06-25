import { useLocation, Navigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';

export default function RegisterSuccess() {
  const { state } = useLocation();
  if (!state) return <Navigate to="/" replace />;

  const { qrDataUrl, event, registration } = state;

  return (
    <div>
      <Navbar />
      <div className="max-w-md mx-auto card p-8 mt-10 text-center">
        <h1 className="text-2xl text-gold font-display mb-2">Pendaftaran Berhasil! 🎉</h1>
        <p className="opacity-80 mb-6">
          Tiketmu untuk <strong>{event.title}</strong> sudah jadi. Barcode juga sudah dikirim ke email & WhatsApp kamu.
        </p>
        <img src={qrDataUrl} alt="QR Tiket" className="mx-auto bg-white p-3 rounded-xl mb-4" />
        <p className="text-xs opacity-60 mb-6 break-all">{registration.barcodeToken}</p>
        <Link to="/customer/dashboard" className="btn-gold">Lihat Dashboard</Link>
      </div>
    </div>
  );
}
