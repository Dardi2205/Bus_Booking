'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Loader2, Plus, Trash2, Bus, MapPin, CalendarDays } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatDateTime, formatPrice } from '@/lib/utils'

type Trip = {
  id: string
  departsAt: string
  arrivesAt: string
  basePrice: number
  status: string
  route: {
    id: string
    originCity: string
    destinationCity: string
  }
  bus: {
    id: string
    plateNumber: string
    busType: string
  }
}

type Route = {
  id: string
  originCity: string
  destinationCity: string
}

type BusType = {
  id: string
  plateNumber: string
}

export default function AdminTripsPage() {
  const { data: session } = useSession()
  const [trips, setTrips] = useState<Trip[]>([])
  const [routes, setRoutes] = useState<Route[]>([])
  const [buses, setBuses] = useState<BusType[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [editingTripId, setEditingTripId] = useState<string | null>(null)
  const [routeId, setRouteId] = useState('')
  const [busId, setBusId] = useState('')
  const [departsAt, setDepartsAt] = useState('')
  const [arrivesAt, setArrivesAt] = useState('')
  const [basePrice, setBasePrice] = useState(29.99)
  const [status, setStatus] = useState('SCHEDULED')

  const loadData = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/trips?meta=1')
    const data = await res.json()
    setTrips(data.trips || [])
    setRoutes(data.routes || [])
    setBuses(data.buses || [])
    setLoading(false)
  }

  useEffect(() => {
    if (session?.user.role !== 'ADMIN') return
    loadData()
  }, [session])

  const handleCreateTrip = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!routeId || !busId || !departsAt || !arrivesAt) {
      toast.error('Please fill in all fields')
      return
    }

    setSubmitting(true)
    try {
      const endpoint = editingTripId ? `/api/admin/trips/${editingTripId}` : '/api/admin/trips'
      const method = editingTripId ? 'PATCH' : 'POST'
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ routeId, busId, departsAt, arrivesAt, basePrice, status }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `Could not ${editingTripId ? 'update' : 'create'} trip`)
      toast.success(editingTripId ? 'Trip updated successfully' : 'Trip created successfully')
      setEditingTripId(null)
      setRouteId('')
      setBusId('')
      setDepartsAt('')
      setArrivesAt('')
      setBasePrice(29.99)
      setStatus('SCHEDULED')
      loadData()
    } catch (err: any) {
      toast.error(err.message || 'Error saving trip')
    } finally {
      setSubmitting(false)
    }
  }

  const startEditingTrip = (trip: Trip) => {
    setEditingTripId(trip.id)
    setRouteId(trip.route.id)
    setBusId(trip.bus.id)
    setDepartsAt(trip.departsAt.slice(0, 16))
    setArrivesAt(trip.arrivesAt.slice(0, 16))
    setBasePrice(trip.basePrice)
    setStatus(trip.status)
  }

  const cancelEditingTrip = () => {
    setEditingTripId(null)
    setRouteId('')
    setBusId('')
    setDepartsAt('')
    setArrivesAt('')
    setBasePrice(29.99)
    setStatus('SCHEDULED')
  }

  const handleDeleteTrip = async (tripId: string) => {
    if (!confirm('Delete this trip? This cannot be undone.')) return
    try {
      const res = await fetch(`/api/admin/trips/${tripId}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Delete failed')
      toast.success('Trip deleted')
      loadData()
    } catch (err: any) {
      toast.error(err.message || 'Could not delete trip')
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trips</h1>
          <p className="text-gray-500 text-sm mt-1">Create, view, and remove scheduled trips</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <CalendarDays className="w-5 h-5" />
          <span>{trips.length} trips loaded</span>
        </div>
      </div>

      <form className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" onSubmit={handleCreateTrip}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Route</label>
          <select className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm" value={routeId} onChange={(e) => setRouteId(e.target.value)}>
            <option value="">Select route</option>
            {routes.map((route) => (
              <option key={route.id} value={route.id}>
                {route.originCity} → {route.destinationCity}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Bus</label>
          <select
            className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm"
            value={busId}
            onChange={(e) => setBusId(e.target.value)}
            disabled={Boolean(editingTripId)}
          >
            <option value="">Select bus</option>
            {buses.map((bus) => (
              <option key={bus.id} value={bus.id}>{bus.plateNumber}</option>
            ))}
          </select>
          {editingTripId && <p className="text-xs text-gray-400">Bus cannot be changed after trip creation.</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Departure</label>
          <input type="datetime-local" className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm" value={departsAt} onChange={(e) => setDepartsAt(e.target.value)} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Arrival</label>
          <input type="datetime-local" className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm" value={arrivesAt} onChange={(e) => setArrivesAt(e.target.value)} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Base Price</label>
          <input type="number" step="0.01" min="0" className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm" value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))} />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Status</label>
          <select className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="SCHEDULED">Scheduled</option>
            <option value="DELAYED">Delayed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="md:col-span-3 lg:col-span-1 flex flex-col items-end gap-2">
          {editingTripId && (
            <button type="button" onClick={cancelEditingTrip} className="w-full rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
              Cancel edit
            </button>
          )}
          <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 text-white px-5 py-3 text-sm font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50">
            <Plus className="w-4 h-4" />
            {submitting ? 'Saving...' : editingTripId ? 'Update Trip' : 'Add Trip'}
          </button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        {loading ? (
          <div className="flex items-center justify-center min-h-[200px]"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
        ) : trips.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p>No trips have been scheduled yet.</p>
            {(routes.length === 0 || buses.length === 0) && (
              <p className="mt-2 text-sm text-gray-400">
                {routes.length === 0 ? 'No routes are available yet. Add routes in Admin → Routes.' : ''}
                {routes.length === 0 && buses.length === 0 ? ' ' : ''}
                {buses.length === 0 ? 'No buses are available yet. Add buses in Admin → Buses.' : ''}
              </p>
            )}
          </div>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Route', 'Bus', 'Depart', 'Arrive', 'Price', 'Status', ''].map((heading) => (
                  <th key={heading} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-400">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {trips.map((trip) => (
                <tr key={trip.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 text-gray-700">{trip.route.originCity} → {trip.route.destinationCity}</td>
                  <td className="px-5 py-4 text-gray-700">{trip.bus.plateNumber} · {trip.bus.busType}</td>
                  <td className="px-5 py-4 text-gray-700">{formatDateTime(trip.departsAt)}</td>
                  <td className="px-5 py-4 text-gray-700">{formatDateTime(trip.arrivesAt)}</td>
                  <td className="px-5 py-4 font-semibold text-gray-900">{formatPrice(trip.basePrice)}</td>
                  <td className="px-5 py-4">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">{trip.status}</span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => startEditingTrip(trip)}
                      className="inline-flex items-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition-colors"
                    >
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDeleteTrip(trip.id)} className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
