import { useEffect, useState } from 'react'
import { getAllRentals, updateRentalStatus } from '../../api'

const STATUS_LABELS = {
  pending: 'Pendiente',
  approved: 'Aprobado',
  rejected: 'Rechazado',
  active: 'Activo',
  closed: 'Cerrado',
}

// Transiciones que el admin puede aplicar según el estado actual
const NEXT_ACTIONS = {
  pending: [
    { status: 'approved', label: 'Aprobar' },
    { status: 'rejected', label: 'Rechazar' },
  ],
  approved: [{ status: 'active', label: 'Marcar activo' }],
  active: [{ status: 'closed', label: 'Cerrar' }],
}

export default function AdminRentals() {
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)

  const load = () => {
    getAllRentals()
      .then(setRentals)
      .catch((e) => setMessage({ type: 'error', text: e.message }))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleAction = async (rental, status) => {
    setMessage(null)
    try {
      await updateRentalStatus(rental.id, status)
      setMessage({
        type: 'success',
        text: `Alquiler actualizado a "${STATUS_LABELS[status]}".`,
      })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <div>
      {message && <p className={`alert alert-${message.type}`}>{message.text}</p>}
      {loading && <p className="page-loading">Cargando…</p>}
      {!loading && rentals.length === 0 && <p>No hay alquileres registrados.</p>}
      {rentals.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Vehículo</th>
                <th>Desde</th>
                <th>Hasta</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rentals.map((r) => (
                <tr key={r.id}>
                  <td>{r.profiles?.full_name || '—'}</td>
                  <td>
                    {r.vehicles ? `${r.vehicles.brand} ${r.vehicles.model}` : '—'}
                  </td>
                  <td>{r.start_date}</td>
                  <td>{r.end_date}</td>
                  <td>${Number(r.total_price ?? 0).toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${r.status}`}>
                      {STATUS_LABELS[r.status] || r.status}
                    </span>
                  </td>
                  <td>
                    {(NEXT_ACTIONS[r.status] || []).map((action) => (
                      <button
                        key={action.status}
                        className="btn btn-sm btn-outline"
                        onClick={() => handleAction(r, action.status)}
                      >
                        {action.label}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
