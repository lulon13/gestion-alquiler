import { useEffect, useState } from 'react'
import { getMyRentals } from '../../api'

const STATUS_LABELS = {
  pending: 'Pendiente',
  approved: 'Aprobado',
  rejected: 'Rechazado',
  active: 'Activo',
  closed: 'Cerrado',
}

export default function MyRentals({ refreshKey = 0 }) {
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    getMyRentals()
      .then(setRentals)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [refreshKey])

  return (
    <section>
      <h2>Mis alquileres</h2>
      {loading && <p className="page-loading">Cargando…</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {!loading && rentals.length === 0 && <p>Todavía no tienes alquileres.</p>}
      {rentals.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Vehículo</th>
                <th>Desde</th>
                <th>Hasta</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {rentals.map((r) => (
                <tr key={r.id}>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
