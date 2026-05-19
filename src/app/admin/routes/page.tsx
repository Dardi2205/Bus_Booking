'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Loader2, Plus, Route as RouteIcon, MapPin, Truck } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminRoutesPage() {
  const { data: session } = useSession()
  const [routes, setRoutes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null)
  const [originCity, setOriginCity] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [durationMinutes, setDurationMinutes] = useState(60)
  const [basePrice, setBasePrice] = useState(10)

  const fetchData = async () => {
    setLoading(true)
    const routesRes = await fetch('/api/admin/routes')
    const routesData = await routesRes.json()
    setRoutes(routesData.routes || [])
    setLoading(false)
  }

  useEffect(() => {
    if (session?.user.role !== 'ADMIN') return
    fetchData()
  }, [session])

  const handleCreateRoute = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!originCity || !destinationCity || !durationMinutes) {
      toast.error('Please fill in all required fields')
      return
    }
    setSubmitting(true)

    try {
      const endpoint = editingRouteId ? `/api/admin/routes/${editingRouteId}` : '/api/admin/routes'
      const method = editingRouteId ? 'PATCH' : 'POST'
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originCity, destinationCity, durationMinutes, basePrice }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `Could not ${editingRouteId ? 'update' : 'create'} route`)
      toast.success(editingRouteId ? 'Route updated' : 'Route created')
      setOriginCity('')
      setDestinationCity('')
      setDurationMinutes(60)
      setBasePrice(10)
      setEditingRouteId(null)
      fetchData()
    } catch (err: any) {
      toast.error(err.message || 'Failed to save route')
    } finally {
      setSubmitting(false)
    }
  }

  const startEditingRoute = (route: any) => {
    setEditingRouteId(route.id)
    setOriginCity(route.originCity)
    setDestinationCity(route.destinationCity)
    setDurationMinutes(route.durationMinutes)
    setBasePrice(route.basePrice)
  }

  const cancelEditingRoute = () => {
    setEditingRouteId(null)
    setOriginCity('')
    setDestinationCity('')
    setDurationMinutes(60)
    setBasePrice(10)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Routes</h1>
          <p className="text-gray-500 text-sm mt-1">Create and manage bus routes for operators</p>
        </div>
      </div>

      <form onSubmit={handleCreateRoute} className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4 card p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Origin city</label>
            <input value={originCity} onChange={(e) => setOriginCity(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-2 text-sm" placeholder="Prishtina" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Destination city</label>
            <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-2 text-sm" placeholder="Gjilan" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Duration (minutes)</label>
            <input type="number" min="1" value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Base price</label>
            <input type="number" min="0" step="0.01" value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-2 text-sm" />
          </div>

          <div className="text-sm text-gray-500 mb-3">
            Routes are assigned to the first available operator record.
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : <><Plus className="w-4 h-4" /> Create route</>}
          </button>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Existing routes</h2>
          {loading ? (
            <div className="flex items-center justify-center min-h-[200px]"><Loader2 className="w-6 h-6 animate-spin text-primary-600" /></div>
          ) : routes.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <RouteIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No routes yet. Create the first route above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {routes.map((route) => (
                <div key={route.id} className="rounded-3xl border border-gray-100 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">{route.originCity} → {route.destinationCity}</p>
                      <p className="text-xs text-gray-500 mt-1">{route.operator?.name || 'Unknown operator'}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">{route._count?.trips || 0} trips</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-500">
                    <span><MapPin className="inline w-3.5 h-3.5 mr-1" />{route.durationMinutes} min</span>
                    <span><Truck className="inline w-3.5 h-3.5 mr-1" />€{route.basePrice}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEditingRoute(route)}
                      className="inline-flex items-center justify-center rounded-full border border-primary-200 bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700 hover:bg-primary-100 transition-colors"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </form>
    </div>
  )
}
