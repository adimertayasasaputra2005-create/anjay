import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { setUser } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/admin/login', { email, password });
      setUser(data.user);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal login');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="card p-10 w-full max-w-sm border-gold/40">
        <h1 className="text-2xl text-gold font-display text-center mb-1">Forheim Society Party</h1>
        <p className="text-center text-xs uppercase tracking-widest opacity-60 mb-8">Admin Portal</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input className="input-dark" type="email" placeholder="Email Admin" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="input-dark" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button className="btn-gold" type="submit">Masuk sebagai Admin</button>
        </form>
      </div>
    </div>
  );
}
