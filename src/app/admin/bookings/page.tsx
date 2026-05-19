'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { formatDateTime, formatPrice } from '@/lib/utils'
import { Search, Loader2, BookOpen, CheckCircle, XCircle, Trash2 } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

const statusColors: Record<string, string> = {
  CONFIRMED: 'bg-green-100 text-green-700',
  PENDING: 'bg-amber-100 text-amber-700',
  CANCELLED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-gray-100 text-gray-600',
}

export default function AdminBookingsPage() {
  const { data: session } = useSession()
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchBookings = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/bookings')
    const data = await res.json()
    setBookings(data.bookings || [])
    setLoading(false)
  }

  useEffect(() => {
    if (session?.user.role !== 'ADMIN') return
    fetchBookings()
  }, [session])

  const handleBookingAction = async (bookingId: string, action: 'confirm' | 'cancel' | 'delete') => {
    if (action === 'delete' && !confirm('Delete this booking? This cannot be undone.')) return
    setActionLoading(bookingId + action)

    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: action === 'delete' ? 'DELETE' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: action === 'delete' ? undefined : JSON.stringify({ action }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Action failed')
      toast.success(action === 'delete' ? 'Booking removed' : action === 'confirm' ? 'Booking confirmed' : 'Booking cancelled')
      fetchBookings()
    } catch (err: any) {
      toast.error(err.message || 'Unable to update booking')
    } finally {
      setActionLoading(null)
    }
  }

  const filtered = bookings.filter((b) =>
    b.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    b.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
    b.seat?.trip?.route?.operator?.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Bookings</h1>
          <p className="text-gray-500 text-sm mt-1">Platform-wide booking management</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 w-64" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-48"><Loader2 className="w-6 h-6 animate-spin text-primary-600" /></div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Customer', 'Route', 'Operator', 'Seat', 'Amount', 'Payment', 'Status', 'Date', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-800">{b.user?.name}</p>
                      <p className="text-xs text-gray-400">{b.user?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 text-xs">{b.seat?.trip?.route?.originCity} → {b.seat?.trip?.route?.destinationCity}</td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">{b.seat?.trip?.route?.operator?.name}</td>
                    <td className="px-5 py-3.5 font-mono text-gray-700">{b.seat?.seatCode}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-600">
                      <div className="font-semibold text-gray-800">{b.payment?.provider === 'card' ? 'Credit Card' : b.payment?.provider === 'cash' ? 'Cash' : b.payment?.provider || 'N/A'}</div>
                      <div className="text-[10px] text-gray-400 mt-1">{b.payment?.status || 'N/A'}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColors[b.status] || 'bg-gray-100 text-gray-600'}`}>{b.status}</span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400">{formatDateTime(b.bookedAt)}</td>
                    <td className="px-5 py-3.5 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => handleBookingAction(b.id, 'confirm')} disabled={actionLoading === b.id + 'confirm'} className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-3 py-2 text-[11px] font-semibold text-white hover:bg-green-700 transition-colors disabled:opacity-50">
                          <CheckCircle className="w-3.5 h-3.5" /> Confirm
                        </button>
                        <button onClick={() => handleBookingAction(b.id, 'cancel')} disabled={actionLoading === b.id + 'cancel'} className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-700 hover:bg-amber-100 transition-colors disabled:opacity-50">
                          <XCircle className="w-3.5 h-3.5" /> Cancel
                        </button>
                      </div>
                      <button onClick={() => handleBookingAction(b.id, 'delete')} disabled={actionLoading === b.id + 'delete'} className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700 hover:bg-red-100 transition-colors disabled:opacity-50">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                      <Link href={`/booking/${b.id}`} className="block text-xs text-primary-600 hover:underline">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
