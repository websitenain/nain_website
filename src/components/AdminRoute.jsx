import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminRoute({ children }) {
  const { session, role, loading } = useAuth();

  if (loading) return null;
  if (!session || role !== 'admin') return <Navigate to="/admin/login" replace />;

  return children;
}
