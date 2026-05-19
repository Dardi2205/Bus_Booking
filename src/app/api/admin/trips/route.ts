import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { buildSeatCodes } from '@/lib/utils'

const tripSchema = z.object({
  routeId: z.string().min(1),
  busId: z.string().min(1),
  departsAt: z.string().min(1),
  arrivesAt: z.string().min(1),
  basePrice: z.number().nonnegative(),
  status: z.string().default('SCHEDULED'),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (req.nextUrl.searchParams.get('meta') === '1') {
    const [trips, routes, buses] = await Promise.all([
      prisma.trip.findMany({
        orderBy: { departsAt: 'desc' },
        include: {
          route: true,
          bus: true,
        },
      }),
      prisma.route.findMany({ orderBy: [{ originCity: 'asc' }, { destinationCity: 'asc' }] }),
      prisma.bus.findMany({ orderBy: { plateNumber: 'asc' } }),
    ])

    return NextResponse.json({ trips, routes, buses })
  }

  const trips = await prisma.trip.findMany({
    orderBy: { departsAt: 'desc' },
    include: {
      route: true,
      bus: true,
    },
  })

  return NextResponse.json({ trips })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const data = tripSchema.parse(body)

    const bus = await prisma.bus.findUnique({ where: { id: data.busId } })
    if (!bus) {
      return NextResponse.json({ error: 'Bus not found' }, { status: 404 })
    }

    const trip = await prisma.$transaction(async (tx) => {
      const createdTrip = await tx.trip.create({
        data: {
          routeId: data.routeId,
          busId: data.busId,
          departsAt: new Date(data.departsAt),
          arrivesAt: new Date(data.arrivesAt),
          basePrice: data.basePrice,
          status: data.status,
        },
        include: { route: true, bus: true },
      })

      const seatCodes = buildSeatCodes(bus.busType, bus.totalSeats)
      const seatRows = seatCodes.map((seatCode) => {
        const row = Number(seatCode.slice(0, -1))
        return {
          tripId: createdTrip.id,
          seatCode,
          seatType: row === 1 ? 'PREMIUM' : 'STANDARD',
          isAvailable: true,
        }
      })

      await tx.seat.createMany({ data: seatRows as any })
      return createdTrip
    })

    return NextResponse.json({ trip })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 })
    }
    console.error(err)
    return NextResponse.json({ error: 'Failed to create trip' }, { status: 500 })
  }
}
