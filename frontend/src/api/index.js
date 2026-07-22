import { supabase } from '../lib/supabaseClient'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

async function getToken() {
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = await getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.error || `Error ${res.status}`)
  }
  return data
}

// Vehículos
export const getVehicles = () => request('/api/vehicles', { auth: false })
export const getAllVehicles = () => request('/api/vehicles?all=true')
export const getVehicle = (id) => request(`/api/vehicles/${id}`, { auth: false })
export const createVehicle = (vehicle) =>
  request('/api/vehicles', { method: 'POST', body: vehicle })
export const updateVehicle = (id, vehicle) =>
  request(`/api/vehicles/${id}`, { method: 'PUT', body: vehicle })
export const deleteVehicle = (id) =>
  request(`/api/vehicles/${id}`, { method: 'DELETE' })

// Alquileres
export const getMyRentals = () => request('/api/rentals/me')
export const createRental = (rental) =>
  request('/api/rentals', { method: 'POST', body: rental })
export const getAllRentals = () => request('/api/rentals')
export const updateRentalStatus = (id, status) =>
  request(`/api/rentals/${id}/status`, { method: 'PATCH', body: { status } })

// Perfiles
export const getMyProfile = () => request('/api/profiles/me')
export const getAllProfiles = () => request('/api/profiles')
