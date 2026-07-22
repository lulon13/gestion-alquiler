import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { session, isAdmin, loading } = useAuth()

  if (loading) {
    return <div className="page-loading">Cargando…</div>
  }
  if (!session) {
    return <Navigate to="/login" replace />
  }
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}
