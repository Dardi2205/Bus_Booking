import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const routeSchema = z.object({
  originCity: z.string().min(1),
  destinationCity: z.string().min(1),
  durationMinutes: z.number().int().positive(),
  basePrice: z.number().nonnegative(),
})

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const data = routeSchema.parse(body)

    const route = await prisma.route.update({
      where: { id: params.id },
      data: {
        originCity: data.originCity,
        destinationCity: data.destinationCity,
        durationMinutes: data.durationMinutes,
        basePrice: data.basePrice,
      },
    })

    return NextResponse.json({ route })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 })
    }
    console.error(err)
    return NextResponse.json({ error: 'Could not update route' }, { status: 500 })
  }
}
