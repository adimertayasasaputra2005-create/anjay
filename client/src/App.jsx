import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/customer/Landing';
import EventDetail from './pages/customer/EventDetail';
import Login from './pages/customer/Login';
import RegisterAccount from './pages/customer/RegisterAccount';
import Register from './pages/customer/Register';
import RegisterSuccess from './pages/customer/RegisterSuccess';
import Dashboard from './pages/customer/Dashboard';
import Profile from './pages/customer/Profile';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEvents from './pages/admin/AdminEvents';
import AdminRegistrations from './pages/admin/AdminRegistrations';
import AdminScan from './pages/admin/AdminScan';
import AdminCheckins from './pages/admin/AdminCheckins';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/events/:id" element={<EventDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register-account" element={<RegisterAccount />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register/success" element={<RegisterSuccess />} />
      <Route path="/customer/dashboard" element={<ProtectedRoute role="customer"><Dashboard /></ProtectedRoute>} />
      <Route path="/customer/profile" element={<ProtectedRoute role="customer"><Profile /></ProtectedRoute>} />

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/events" element={<ProtectedRoute role="admin"><AdminEvents /></ProtectedRoute>} />
      <Route path="/admin/registrations" element={<ProtectedRoute role="admin"><AdminRegistrations /></ProtectedRoute>} />
      <Route path="/admin/scan" element={<ProtectedRoute role="admin"><AdminScan /></ProtectedRoute>} />
      <Route path="/admin/checkins" element={<ProtectedRoute role="admin"><AdminCheckins /></ProtectedRoute>} />
    </Routes>
  );
}
