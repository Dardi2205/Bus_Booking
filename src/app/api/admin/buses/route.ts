import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const buses = await prisma.bus.findMany({
    include: { operator: { select: { id: true, name: true } } },
    orderBy: { plateNumber: 'asc' },
  })

  return NextResponse.json({ buses })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { plateNumber, totalSeats, busType } = await req.json()
  if (!plateNumber || !totalSeats) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }
  const normalizedType = (busType || 'STANDARD').toUpperCase()
  if (normalizedType.includes('DOUBLE') && Number(totalSeats) < 50) {
    return NextResponse.json({ error: 'Double-decker buses must have at least 50 seats' }, { status: 400 })
  }

  let operator = await prisma.operator.findFirst({ where: { isApproved: true }, orderBy: { createdAt: 'asc' } })

  if (!operator) {
    operator = await prisma.operator.findUnique({ where: { userId: session.user.id } })
  }

  if (!operator) {
    operator = await prisma.operator.create({
      data: {
        user: { connect: { id: session.user.id } },
        name: session.user.name || 'Default Operator',
        contactEmail: session.user.email || `operator+${session.user.id}@example.com`,
        isApproved: true,
      },
    })
  }

  try {
    const bus = await prisma.bus.create({
      data: {
        operatorId: operator.id,
        plateNumber,
        totalSeats: Number(totalSeats),
        busType: normalizedType,
      },
    })

    return NextResponse.json({ bus })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ error: 'Could not create bus' }, { status: 500 })
  }
}
