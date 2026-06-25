import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';

export default function RegisterAccount() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [error, setError] = useState('');
  const { setUser } = useAuth();
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/customer/register', form);
      setUser(data.user);
      navigate('/register');
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal mendaftar');
    }
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-md mx-auto card p-8 mt-10">
        <h1 className="text-2xl text-gold font-display mb-6">Buat Akun Tamu</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input className="input-dark" placeholder="Nama Lengkap" value={form.name} onChange={(e) => update('name', e.target.value)} required />
          <input className="input-dark" placeholder="Alamat" value={form.address} onChange={(e) => update('address', e.target.value)} />
          <input className="input-dark" type="email" placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} required />
          <input className="input-dark" placeholder="No. WhatsApp (+62...)" value={form.phone} onChange={(e) => update('phone', e.target.value)} required />
          <input className="input-dark" type="password" placeholder="Password" value={form.password} onChange={(e) => update('password', e.target.value)} required />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button className="btn-gold" type="submit">Daftar</button>
        </form>
      </div>
    </div>
  );
}
