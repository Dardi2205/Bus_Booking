import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const bookings = await prisma.booking.findMany({
    include: {
      user: { select: { name: true, email: true } },
      seat: {
        include: {
          trip: { include: { route: { include: { operator: true } } } },
        },
      },
      payment: true,
    },
    orderBy: { bookedAt: 'desc' },
    take: 500,
  })

  return NextResponse.json({ bookings })
}
