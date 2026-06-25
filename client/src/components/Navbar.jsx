import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b border-gold/20">
      <Link to="/" className="font-display text-xl text-gold tracking-wide">
        Forheim Society Party
      </Link>
      <div className="flex items-center gap-4 text-sm">
        {!user && (
          <>
            <Link to="/login" className="hover:text-gold">Login Tamu</Link>
            <Link to="/admin/login" className="hover:text-gold opacity-70">Admin</Link>
          </>
        )}
        {user?.role === 'customer' && (
          <>
            <Link to="/customer/dashboard" className="hover:text-gold">Dashboard</Link>
            <button onClick={handleLogout} className="hover:text-gold">Keluar</button>
          </>
        )}
        {user?.role === 'admin' && (
          <>
            <Link to="/admin/dashboard" className="hover:text-gold">Admin Panel</Link>
            <button onClick={handleLogout} className="hover:text-gold">Keluar</button>
          </>
        )}
      </div>
    </nav>
  );
}
