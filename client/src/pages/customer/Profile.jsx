import { useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';

export default function Profile() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', address: user?.address || '', phone: user?.phone || '' });
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    await api.put('/auth/me', form);
    await refresh();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-md mx-auto card p-8 mt-10">
        <h1 className="text-2xl text-gold font-display mb-6">Profil Saya</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input className="input-dark" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama" />
          <input className="input-dark" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Alamat" />
          <input className="input-dark" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="WhatsApp" />
          <input className="input-dark opacity-50" value={user?.email} disabled />
          {saved && <p className="text-green-400 text-sm">Tersimpan!</p>}
          <button className="btn-gold" type="submit">Simpan</button>
        </form>
      </div>
    </div>
  );
}
