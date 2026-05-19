'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Loader2, Plus, Truck } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminBusesPage() {
  const { data: session } = useSession()
  const [buses, setBuses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [plateNumber, setPlateNumber] = useState('')
  const [totalSeats, setTotalSeats] = useState(40)
  const [busType, setBusType] = useState('STANDARD')

  const fetchData = async () => {
    setLoading(true)
    const busesRes = await fetch('/api/admin/buses')
    const busesData = await busesRes.json()
    setBuses(busesData.buses || [])
    setLoading(false)
  }

  useEffect(() => {
    if (session?.user.role !== 'ADMIN') return
    fetchData()
  }, [session])

  const handleCreateBus = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!plateNumber || !totalSeats) {
      toast.error('Please fill in all required fields')
      return
    }
    setSubmitting(true)

    try {
      const res = await fetch('/api/admin/buses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plateNumber, totalSeats, busType }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not create bus')
      toast.success('Bus added')
      setPlateNumber('')
      setTotalSeats(40)
      setBusType('STANDARD')
      fetchData()
    } catch (err: any) {
      toast.error(err.message || 'Failed to create bus')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Buses</h1>
          <p className="text-gray-500 text-sm mt-1">Add and manage buses for operator routes</p>
        </div>
      </div>

      <form onSubmit={handleCreateBus} className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4 card p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Plate number</label>
            <input value={plateNumber} onChange={(e) => setPlateNumber(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-2 text-sm" placeholder="XK 123 AB" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Total seats</label>
            <input type="number" min="10" value={totalSeats} onChange={(e) => setTotalSeats(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Bus type</label>
            <select value={busType} onChange={(e) => setBusType(e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-2 text-sm">
              <option value="STANDARD">Standard</option>
              <option value="LUXURY">Luxury</option>
              <option value="DOUBLE_DECKER">Double Decker</option>
              <option value="MINIBUS">Minibus</option>
            </select>
          </div>

          <div className="text-sm text-gray-500 mb-3">
            Buses are assigned to an operator automatically.
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Adding...</> : <><Plus className="w-4 h-4" /> Add bus</>}
          </button>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Existing buses</h2>
          {loading ? (
            <div className="flex items-center justify-center min-h-[200px]"><Loader2 className="w-6 h-6 animate-spin text-primary-600" /></div>
          ) : buses.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Truck className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No buses yet. Add the first bus above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {buses.map((bus) => (
                <div key={bus.id} className="rounded-3xl border border-gray-100 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">{bus.plateNumber}</p>
                      <p className="text-xs text-gray-500 mt-1">{bus.operator?.name || 'Unknown operator'}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">{bus.busType}</span>
                  </div>
                  <div className="mt-3 text-xs text-gray-500">
                    Seats: {bus.totalSeats}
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
