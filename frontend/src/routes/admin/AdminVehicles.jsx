import { useEffect, useState } from 'react'
import { getAllVehicles, createVehicle, updateVehicle, deleteVehicle } from '../../api'

const EMPTY_FORM = {
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  plate: '',
  daily_price: '',
  image_url: '',
  status: 'available',
}

const STATUS_LABELS = {
  available: 'Disponible',
  rented: 'Alquilado',
  maintenance: 'Mantenimiento',
}

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    getAllVehicles()
      .then(setVehicles)
      .catch((e) => setMessage({ type: 'error', text: e.message }))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    const payload = {
      ...form,
      year: Number(form.year),
      daily_price: Number(form.daily_price),
      image_url: form.image_url || null,
    }
    try {
      if (editingId) {
        await updateVehicle(editingId, payload)
        setMessage({ type: 'success', text: 'Vehículo actualizado.' })
      } else {
        await createVehicle(payload)
        setMessage({ type: 'success', text: 'Vehículo creado.' })
      }
      setForm(EMPTY_FORM)
      setEditingId(null)
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  const handleEdit = (v) => {
    setEditingId(v.id)
    setForm({
      brand: v.brand,
      model: v.model,
      year: v.year,
      plate: v.plate,
      daily_price: v.daily_price,
      image_url: v.image_url || '',
      status: v.status,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (v) => {
    if (!window.confirm(`¿Eliminar ${v.brand} ${v.model} (${v.plate})?`)) return
    setMessage(null)
    try {
      await deleteVehicle(v.id)
      setMessage({ type: 'success', text: 'Vehículo eliminado.' })
      load()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <div>
      {message && <p className={`alert alert-${message.type}`}>{message.text}</p>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Editar vehículo' : 'Nuevo vehículo'}</h3>
        <div className="form-grid">
          <label>
            Marca
            <input name="brand" value={form.brand} onChange={handleChange} required />
          </label>
          <label>
            Modelo
            <input name="model" value={form.model} onChange={handleChange} required />
          </label>
          <label>
            Año
            <input
              name="year"
              type="number"
              min="1990"
              max="2100"
              value={form.year}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Placa
            <input name="plate" value={form.plate} onChange={handleChange} required />
          </label>
          <label>
            Precio por día ($)
            <input
              name="daily_price"
              type="number"
              step="0.01"
              min="0"
              value={form.daily_price}
              onChange={handleChange}
              required
            />
          </label>
          <label>
            Estado
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="available">Disponible</option>
              <option value="rented">Alquilado</option>
              <option value="maintenance">Mantenimiento</option>
            </select>
          </label>
          <label className="form-span-2">
            URL de imagen (opcional)
            <input name="image_url" value={form.image_url} onChange={handleChange} />
          </label>
        </div>
        <div className="modal-actions">
          {editingId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null)
                setForm(EMPTY_FORM)
              }}
            >
              Cancelar edición
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            {editingId ? 'Guardar cambios' : 'Crear vehículo'}
          </button>
        </div>
      </form>

      <h3>Flota ({vehicles.length})</h3>
      {loading && <p className="page-loading">Cargando…</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Vehículo</th>
              <th>Año</th>
              <th>Placa</th>
              <th>Precio/día</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id}>
                <td>
                  {v.brand} {v.model}
                </td>
                <td>{v.year}</td>
                <td>{v.plate}</td>
                <td>${Number(v.daily_price).toFixed(2)}</td>
                <td>
                  <span className={`badge badge-${v.status}`}>
                    {STATUS_LABELS[v.status] || v.status}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-outline" onClick={() => handleEdit(v)}>
                    Editar
                  </button>{' '}
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(v)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
