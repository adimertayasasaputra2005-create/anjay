import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { setUser } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/customer/login', { email, password });
      setUser(data.user);
      navigate('/customer/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Gagal login');
    }
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-md mx-auto card p-8 mt-10">
        <h1 className="text-2xl text-gold font-display mb-6">Login Tamu</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input className="input-dark" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="input-dark" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button className="btn-gold" type="submit">Masuk</button>
        </form>
        <p className="mt-4 text-sm opacity-80">
          Belum punya akun? <Link to="/register-account" className="text-gold underline">Daftar Akun</Link>
        </p>
      </div>
    </div>
  );
}
