import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const tripUpdateSchema = z.object({
  routeId: z.string().min(1),
  busId: z.string().min(1),
  departsAt: z.string().min(1),
  arrivesAt: z.string().min(1),
  basePrice: z.number().nonnegative(),
  status: z.string().min(1),
})

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    await prisma.trip.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ error: 'Could not delete trip' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const data = tripUpdateSchema.parse(body)

    const trip = await prisma.trip.update({
      where: { id: params.id },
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

    return NextResponse.json({ trip })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 })
    }
    console.error(err)
    return NextResponse.json({ error: 'Could not update trip' }, { status: 500 })
  }
}
