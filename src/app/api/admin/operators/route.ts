import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const operators = await prisma.operator.findMany({
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { routes: true, buses: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ operators })
}
