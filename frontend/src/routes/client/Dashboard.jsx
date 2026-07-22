import { useEffect, useState } from 'react'
import { getVehicles, createRental } from '../../api'
import { useAuth } from '../../context/AuthContext'
import VehicleCard from '../../components/VehicleCard'
import MyRentals from './MyRentals'

export default function Dashboard() {
  const { profile } = useAuth()
  const [vehicles, setVehicles] = useState([])
  const [selected, setSelected] = useState(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [message, setMessage] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    getVehicles().then(setVehicles).catch(() => setVehicles([]))
  }, [refreshKey])

  const handleReserve = async (e) => {
    e.preventDefault()
    setMessage(null)
    try {
      await createRental({
        vehicle_id: selected.id,
        start_date: startDate,
        end_date: endDate,
      })
      setMessage({ type: 'success', text: 'Solicitud enviada. Un administrador la revisará.' })
      setSelected(null)
      setStartDate('')
      setEndDate('')
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <div>
      <h1>Hola, {profile?.full_name} 👋</h1>

      {message && (
        <p className={`alert alert-${message.type}`}>{message.text}</p>
      )}

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>
              Reservar {selected.brand} {selected.model}
            </h3>
            <p>
              ${Number(selected.daily_price).toFixed(2)}/día
            </p>
            <form onSubmit={handleReserve}>
              <label>
                Desde
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </label>
              <label>
                Hasta
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </label>
              {startDate && endDate && new Date(endDate) > new Date(startDate) && (
                <p className="modal-total">
                  Total estimado: $
                  {(
                    ((new Date(endDate) - new Date(startDate)) / 86400000) *
                    Number(selected.daily_price)
                  ).toFixed(2)}
                </p>
              )}
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSelected(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirmar solicitud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <section>
        <h2>Vehículos disponibles</h2>
        {vehicles.length === 0 && <p>No hay vehículos disponibles ahora mismo.</p>}
        <div className="vehicle-grid">
          {vehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} onReserve={setSelected} />
          ))}
        </div>
      </section>

      <MyRentals refreshKey={refreshKey} />
    </div>
  )
}
