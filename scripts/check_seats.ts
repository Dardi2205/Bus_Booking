import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const trips = await prisma.trip.findMany({
    include: { bus: true, seats: { select: { seatCode: true } } },
    orderBy: { departsAt: 'asc' },
  })

  console.log('Trips', trips.length)
  for (const t of trips) {
    if (t.bus.busType.toUpperCase().includes('LUXURY') || t.bus.busType.toUpperCase().includes('DOUBLE')) {
      const seatCodes = t.seats.map((s) => s.seatCode).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      const expected = (await import('../src/lib/utils.ts')).buildSeatCodes(t.bus.busType, t.bus.totalSeats)
      console.log('Trip', t.id, t.bus.busType, t.bus.totalSeats)
      console.log('Expected first 30', expected.slice(0, 30))
      console.log('Actual first 30', seatCodes.slice(0, 30))
      const mismatch = seatCodes.filter((code, idx) => code !== expected[idx])
      console.log('Mismatch count', mismatch.length)
      if (mismatch.length > 0) {
        console.log(mismatch.slice(0, 20))
      }
      break
    }
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
