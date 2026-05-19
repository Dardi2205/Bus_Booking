import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const routes = await prisma.route.findMany({
    include: {
      operator: { select: { id: true, name: true } },
      _count: { select: { trips: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ routes })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { originCity, destinationCity, durationMinutes, basePrice } = await req.json()

  if (!originCity || !destinationCity || !durationMinutes) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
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
    const route = await prisma.route.create({
      data: {
        operatorId: operator.id,
        originCity,
        destinationCity,
        durationMinutes: Number(durationMinutes),
        basePrice: Number(basePrice) || 0,
      },
    })

    return NextResponse.json({ route })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ error: 'Could not create route' }, { status: 500 })
  }
}
