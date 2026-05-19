'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { formatPrice, formatDateTime } from '@/lib/utils'
import { Users, Building2, BookOpen, DollarSign, AlertCircle, Loader2, ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import Link from 'next/link'

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
    if (status === 'authenticated' && session.user.role !== 'ADMIN') router.push('/')
  }, [status, session, router])

  useEffect(() => {
    if (session?.user.role !== 'ADMIN') return
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false))
  }, [session])

  if (loading || !stats) {
    return <div className="flex items-center justify-center min-h-64"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
  }

  const cards = [
    { label: 'Total Customers', value: stats.totalUsers, sub: 'Registered users', icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Active Operators', value: stats.totalOperators, sub: `${stats.pendingOperators} pending approval`, icon: Building2, color: 'bg-purple-50 text-purple-600' },
    { label: 'Total Trips', value: stats.totalTrips, sub: 'Scheduled trips', icon: CalendarDays, color: 'bg-cyan-50 text-cyan-600' },
    { label: 'Total Bookings', value: stats.totalBookings, sub: 'Confirmed bookings', icon: BookOpen, color: 'bg-green-50 text-green-600' },
    { label: 'Platform Revenue', value: formatPrice(stats.platformRevenue), sub: '12% of total sales', icon: DollarSign, color: 'bg-amber-50 text-amber-600' },
  ]

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Platform overview and management</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/routes" className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:border-primary-300 hover:text-primary-800 transition-colors">
            <MapPin className="w-4 h-4" /> Edit Routes
          </Link>
          <Link href="/admin/trips" className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:border-primary-300 hover:text-primary-800 transition-colors">
            <CalendarDays className="w-4 h-4" /> Edit Trips
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {cards.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-gray-300" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 mb-8">
        <Link href="/admin/routes" className="rounded-3xl border border-gray-200 bg-white p-5 text-left shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">Manage routes</p>
              <p className="text-xs text-gray-500 mt-1">Edit route details and pricing</p>
            </div>
            <MapPin className="w-5 h-5 text-primary-600" />
          </div>
        </Link>
        <Link href="/admin/trips" className="rounded-3xl border border-gray-200 bg-white p-5 text-left shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">Manage trips</p>
              <p className="text-xs text-gray-500 mt-1">Create, update, or remove scheduled trips</p>
            </div>
            <CalendarDays className="w-5 h-5 text-primary-600" />
          </div>
        </Link>
      </div>

      {stats.pendingOperators > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">{stats.pendingOperators} operator{stats.pendingOperators > 1 ? 's' : ''} awaiting approval</p>
            <p className="text-xs text-amber-600 mt-0.5">Review and approve or reject operator applications.</p>
          </div>
          <Link href="/admin/operators" className="text-sm font-semibold text-amber-700 hover:text-amber-900 transition-colors">Review →</Link>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900">Recent Bookings</h2>
          <Link href="/admin/bookings" className="text-sm text-primary-600 hover:text-primary-700 font-medium">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {['Customer', 'Route', 'Operator', 'Date', 'Amount', 'Status'].map((h) => (
                  <th key={h} className="pb-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stats.recentBookings.map((b: any) => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3">
                    <p className="font-medium text-gray-800">{b.user.name}</p>
                    <p className="text-xs text-gray-400">{b.user.email}</p>
                  </td>
                  <td className="py-3 text-gray-600">{b.seat?.trip?.route?.originCity} → {b.seat?.trip?.route?.destinationCity}</td>
                  <td className="py-3 text-gray-500 text-xs">{b.seat?.trip?.route?.operator?.name}</td>
                  <td className="py-3 text-gray-400 text-xs">{formatDateTime(b.bookedAt)}</td>
                  <td className="py-3 font-semibold text-gray-800">{formatPrice(b.amountPaid)}</td>
                  <td className="py-3">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${b.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : b.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
