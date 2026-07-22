import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { session, profile, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        🚗 AlquilaYa
      </Link>
      <div className="navbar-links">
        <Link to="/">Catálogo</Link>
        {session ? (
          <>
            {isAdmin ? (
              <Link to="/admin">Panel Admin</Link>
            ) : (
              <Link to="/dashboard">Mi Panel</Link>
            )}
            <span className="navbar-user">{profile?.full_name}</span>
            <button className="btn btn-outline" onClick={handleLogout}>
              Salir
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/signup" className="btn btn-primary">
              Registrarse
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
