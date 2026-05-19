import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const [totalUsers, totalOperators, pendingOperators, totalBookings, totalRevenue, totalTrips, recentBookings] = await Promise.all([
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.operator.count({ where: { isApproved: true } }),
    prisma.operator.count({ where: { isApproved: false } }),
    prisma.booking.count({ where: { status: 'CONFIRMED' } }),
    prisma.payment.aggregate({ where: { status: 'COMPLETED' }, _sum: { amount: true } }),
    prisma.trip.count(),
    prisma.booking.findMany({
      take: 10,
      orderBy: { bookedAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        seat: { include: { trip: { include: { route: { include: { operator: true } } } } } },
        payment: true,
      },
    }),
  ])

  return NextResponse.json({
    totalUsers,
    totalOperators,
    pendingOperators,
    totalBookings,
    totalTrips,
    totalRevenue: totalRevenue._sum.amount ?? 0,
    platformRevenue: (totalRevenue._sum.amount ?? 0) * 0.12,
    recentBookings,
  })
}
