import { useState } from 'react'
import AdminVehicles from './AdminVehicles'
import AdminRentals from './AdminRentals'

export default function AdminPanel() {
  const [tab, setTab] = useState('vehicles')

  return (
    <div>
      <h1>Panel de administración</h1>
      <div className="tabs">
        <button
          className={tab === 'vehicles' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('vehicles')}
        >
          Vehículos
        </button>
        <button
          className={tab === 'rentals' ? 'tab tab-active' : 'tab'}
          onClick={() => setTab('rentals')}
        >
          Alquileres
        </button>
      </div>
      {tab === 'vehicles' ? <AdminVehicles /> : <AdminRentals />}
    </div>
  )
}
