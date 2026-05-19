'use client'

import { useEffect, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { formatDateTime, formatPrice, formatDate } from '@/lib/utils'
import { User, Mail, Phone, Calendar, Bus, Ticket, Download, XCircle, CheckCircle2, Clock, LogOut, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

const statusColors: Record<string, string> = {
  CONFIRMED: 'bg-green-100 text-green-700',
  PENDING: 'bg-amber-100 text-amber-700',
  CANCELLED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-gray-100 text-gray-600',
}

const StatusIcon = ({ status }: { status: string }) => {
  if (status === 'CONFIRMED') return <CheckCircle2 className="w-3.5 h-3.5" />
  if (status === 'CANCELLED') return <XCircle className="w-3.5 h-3.5" />
  return <Clock className="w-3.5 h-3.5" />
}

export default function AccountPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login?callbackUrl=/account')
  }, [status, router])

  useEffect(() => {
    if (!session) return
    fetch('/api/bookings')
      .then((r) => r.json())
      .then((d) => setBookings(d.bookings || []))
      .finally(() => setLoading(false))
  }, [session])

  if (status === 'loading' || !session) return null

  const now = new Date()
  const upcoming = bookings.filter(
    (b) => new Date(b.seat.trip.departsAt) >= now && b.status !== 'CANCELLED'
  )
  const past = bookings.filter(
    (b) => new Date(b.seat.trip.departsAt) < now || b.status === 'CANCELLED'
  )

  const displayBookings = activeTab === 'upcoming' ? upcoming : past

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile sidebar */}
          <div className="lg:col-span-1 space-y-5">
            <div className="card text-center">
              <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white text-3xl font-bold shadow-md">
                {session.user.name?.[0]?.toUpperCase()}
              </div>
              <h2 className="font-bold text-gray-900 text-lg">{session.user.name}</h2>
              <p className="text-gray-500 text-sm">{session.user.email}</p>
              <span className={`inline-flex mt-2 text-xs font-medium px-3 py-1 rounded-full ${session.user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : session.user.role === 'OPERATOR' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                {session.user.role}
              </span>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3 text-sm">Account info</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 truncate">{session.user.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Bus className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{bookings.length} total booking{bookings.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-3 text-sm">Booking menu</h3>
              <div className="space-y-2">
                <Link href="/account#booking-list" className="flex items-center gap-3 px-4 py-3 rounded-2xl border border-gray-200 hover:border-primary-200 transition-colors">
                  <Ticket className="w-4 h-4 text-primary-600" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">View tickets</p>
                    <p className="text-xs text-gray-500">Open your bookings and ticket details.</p>
                  </div>
                </Link>
              </div>
            </div>

            {session.user.role === 'ADMIN' && (
              <Link href="/admin/dashboard" className="card flex items-center justify-between hover:border-primary-200 transition-colors cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <User className="w-4 h-4 text-purple-600" />
                  </div>
                  <span className="text-sm font-semibold text-gray-700">Admin Panel</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600" />
              </Link>
            )}

            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="w-full flex items-center justify-center gap-2 text-red-600 hover:bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>

          {/* Bookings */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900">My Trips</h2>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5 w-fit">
              {(['upcoming', 'past'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  {tab === 'upcoming' ? `Upcoming (${upcoming.length})` : `Past (${past.length})`}
                </button>
              ))}
            </div>

            {loading && (
              <div className="space-y-4">
                {[1, 2].map((i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
              </div>
            )}

            {!loading && displayBookings.length === 0 && (
              <div className="card text-center py-16">
                <Bus className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <p className="font-semibold text-gray-500">No {activeTab} trips</p>
                {activeTab === 'upcoming' && (
                  <Link href="/search" className="btn-primary inline-block mt-4 text-sm py-2.5 px-5">
                    Find a trip
                  </Link>
                )}
              </div>
            )}

            <div className="space-y-4">
              {displayBookings.map((booking) => {
                const trip = booking.seat.trip
                return (
                  <Link
                    key={booking.id}
                    href={`/booking/${booking.id}`}
                    className="block card hover:shadow-md hover:border-primary-200 transition-all duration-200 group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${statusColors[booking.status] || 'bg-gray-100 text-gray-600'}`}>
                          <StatusIcon status={booking.status} />
                          {booking.status}
                        </span>
                        <span className="text-xs text-gray-400 font-mono">{booking.id.slice(-8).toUpperCase()}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-primary-600">{formatPrice(booking.amountPaid)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <p className="font-bold text-gray-900">
                          {trip.route.originCity} → {trip.route.destinationCity}
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {formatDateTime(trip.departsAt)} · Seat {booking.seat.seatCode}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{trip.route.operator.name}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
