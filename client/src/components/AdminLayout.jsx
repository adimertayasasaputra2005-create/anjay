import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/registrations', label: 'Pendaftar' },
  { to: '/admin/scan', label: 'Scan Check-in' },
  { to: '/admin/checkins', label: 'List Check-in' },
];

export default function AdminLayout({ children }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login');
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 border-r border-gold/20 p-6 flex flex-col">
        <h2 className="text-gold font-display text-lg mb-1">Forheim Admin</h2>
        <p className="text-xs opacity-60 mb-8">{user?.name}</p>
        <nav className="flex flex-col gap-2 flex-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm ${isActive ? 'bg-gold/20 text-gold' : 'hover:bg-gold/10'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button onClick={handleLogout} className="text-sm opacity-70 hover:text-gold text-left">Keluar</button>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
