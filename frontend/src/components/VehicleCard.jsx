const STATUS_LABELS = {
  available: 'Disponible',
  rented: 'Alquilado',
  maintenance: 'Mantenimiento',
}

export default function VehicleCard({ vehicle, onReserve, showStatus = false }) {
  return (
    <div className="vehicle-card">
      <div className="vehicle-image">
        {vehicle.image_url ? (
          <img src={vehicle.image_url} alt={`${vehicle.brand} ${vehicle.model}`} />
        ) : (
          <div className="vehicle-image-placeholder">🚙</div>
        )}
        {showStatus && (
          <span className={`badge badge-${vehicle.status}`}>
            {STATUS_LABELS[vehicle.status] || vehicle.status}
          </span>
        )}
      </div>
      <div className="vehicle-body">
        <h3>
          {vehicle.brand} {vehicle.model}
        </h3>
        <p className="vehicle-meta">
          Año {vehicle.year} · Placa {vehicle.plate}
        </p>
        <div className="vehicle-footer">
          <span className="vehicle-price">
            ${Number(vehicle.daily_price).toFixed(2)}
            <small>/día</small>
          </span>
          {onReserve && (
            <button className="btn btn-primary" onClick={() => onReserve(vehicle)}>
              Reservar
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
