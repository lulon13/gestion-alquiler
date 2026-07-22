import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getVehicles } from '../api'
import { useAuth } from '../context/AuthContext'
import VehicleCard from '../components/VehicleCard'

export default function Landing() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { session } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    getVehicles()
      .then(setVehicles)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const handleReserve = () => {
    navigate(session ? '/dashboard' : '/login')
  }

  return (
    <div>
      <section className="hero">
        <h1>Alquila el vehículo perfecto</h1>
        <p>Reserva en minutos. Sin complicaciones, sin letra pequeña.</p>
      </section>

      <h2>Vehículos disponibles</h2>
      {loading && <p className="page-loading">Cargando catálogo…</p>}
      {error && <p className="alert alert-error">No se pudo cargar el catálogo: {error}</p>}
      {!loading && !error && vehicles.length === 0 && (
        <p>No hay vehículos disponibles por el momento.</p>
      )}
      <div className="vehicle-grid">
        {vehicles.map((v) => (
          <VehicleCard key={v.id} vehicle={v} onReserve={handleReserve} />
        ))}
      </div>
    </div>
  )
}
