import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { addDays, setHours, setMinutes } from 'date-fns'
import { buildSeatCodes } from '../src/lib/utils'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding Zhitia Turist database...')

  // Clear existing data
  await prisma.ticket.deleteMany()
  await prisma.payment.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.seat.deleteMany()
  await prisma.trip.deleteMany()
  await prisma.route.deleteMany()
  await prisma.bus.deleteMany()
  await prisma.operator.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.user.deleteMany()

  // Create users
  const adminHash = await bcrypt.hash('admin123', 12)
  const operatorHash = await bcrypt.hash('operator123', 12)
  const customerHash = await bcrypt.hash('customer123', 12)

  const adminUser = await prisma.user.create({
    data: { name: 'Admin User', email: 'admin@zhitiaturist.com', passwordHash: adminHash, role: 'ADMIN' },
  })

  const operatorUser1 = await prisma.user.create({
    data: { name: 'Euro Arrivals', email: 'operator@euroarrivals.com', passwordHash: operatorHash, role: 'OPERATOR' },
  })
  const operatorUser2 = await prisma.user.create({
    data: { name: 'BalkanX Manager', email: 'operator@balkanx.com', passwordHash: operatorHash, role: 'OPERATOR' },
  })
  const operatorUser3 = await prisma.user.create({
    data: { name: 'FlexBus Admin', email: 'operator@flexbus.com', passwordHash: operatorHash, role: 'OPERATOR' },
  })

  const customerUser = await prisma.user.create({
    data: { name: 'Test Customer', email: 'customer@zhitiaturist.com', passwordHash: customerHash, role: 'CUSTOMER', phone: '+383 44 123 456' },
  })

  console.log('Users created')

  // Create operators
  const euroArrivals = await prisma.operator.create({
    data: { userId: operatorUser1.id, name: 'Euro Arrivals', contactEmail: 'info@euroarrivals.com', isApproved: true, bankAccount: 'XK051234567890123456' },
  })
  const balkanX = await prisma.operator.create({
    data: { userId: operatorUser2.id, name: 'BalkanX', contactEmail: 'info@balkanx.com', isApproved: true, bankAccount: 'XK059876543210987654' },
  })
  const flexBus = await prisma.operator.create({
    data: { userId: operatorUser3.id, name: 'FlexBus', contactEmail: 'info@flexbus.com', isApproved: true, bankAccount: 'XK055555555555555555' },
  })

  console.log('Operators created')

  // Create buses
  const buses = await Promise.all([
    prisma.bus.create({ data: { operatorId: euroArrivals.id, plateNumber: 'XK 001 EA', totalSeats: 52, busType: 'STANDARD' } }),
    prisma.bus.create({ data: { operatorId: euroArrivals.id, plateNumber: 'XK 002 EA', totalSeats: 44, busType: 'LUXURY' } }),
    prisma.bus.create({ data: { operatorId: balkanX.id, plateNumber: 'MK 100 BX', totalSeats: 48, busType: 'STANDARD' } }),
    prisma.bus.create({ data: { operatorId: balkanX.id, plateNumber: 'MK 101 BX', totalSeats: 56, busType: 'STANDARD' } }),
    prisma.bus.create({ data: { operatorId: flexBus.id, plateNumber: 'AL 200 FB', totalSeats: 50, busType: 'LUXURY' } }),
    prisma.bus.create({ data: { operatorId: flexBus.id, plateNumber: 'AL 201 FB', totalSeats: 40, busType: 'MINIBUS' } }),
  ])

  console.log('Buses created')

  // Create routes
  const routes = await Promise.all([
    prisma.route.create({ data: { operatorId: euroArrivals.id, originCity: 'Prizren', destinationCity: 'Suhareka', durationMinutes: 50, basePrice: 6, stops: JSON.stringify(['Gjakova']) } }),
    prisma.route.create({ data: { operatorId: euroArrivals.id, originCity: 'Suhareka', destinationCity: 'Malisheva', durationMinutes: 45, basePrice: 6, stops: JSON.stringify(['Ferizaj']) } }),
    prisma.route.create({ data: { operatorId: euroArrivals.id, originCity: 'Malisheva', destinationCity: 'Prishtina', durationMinutes: 55, basePrice: 7, stops: JSON.stringify(['Gjilan']) } }),
    prisma.route.create({ data: { operatorId: balkanX.id, originCity: 'Prishtina', destinationCity: 'Belgrade', durationMinutes: 360, basePrice: 28, stops: JSON.stringify(['Mitrovica', 'Nis']) } }),
    prisma.route.create({ data: { operatorId: balkanX.id, originCity: 'Belgrade', destinationCity: 'Zagreb', durationMinutes: 255, basePrice: 30, stops: JSON.stringify(['Novi Sad']) } }),
    prisma.route.create({ data: { operatorId: flexBus.id, originCity: 'Zagreb', destinationCity: 'Kranj', durationMinutes: 120, basePrice: 18, stops: JSON.stringify(['Zasavje']) } }),
    prisma.route.create({ data: { operatorId: flexBus.id, originCity: 'Zagreb', destinationCity: 'Koper', durationMinutes: 180, basePrice: 22, stops: JSON.stringify(['Novo Mesto']) } }),
    prisma.route.create({ data: { operatorId: flexBus.id, originCity: 'Zagreb', destinationCity: 'Ljubljana', durationMinutes: 140, basePrice: 20, stops: JSON.stringify(['Kranj']) } }),
    prisma.route.create({ data: { operatorId: flexBus.id, originCity: 'Ljubljana', destinationCity: 'Trieste', durationMinutes: 100, basePrice: 24, stops: JSON.stringify(['Postojna']) } }),
    prisma.route.create({ data: { operatorId: flexBus.id, originCity: 'Trieste', destinationCity: 'Venice', durationMinutes: 140, basePrice: 28, stops: JSON.stringify(['Monfalcone']) } }),
  ])

  console.log('Routes created')

  // Create trips for the next 7 days
  const tripsData = []
  const now = new Date()

  // Local Kosovo routes (multiple daily)
  for (let day = 0; day < 7; day++) {
    const base = addDays(now, day)
    for (const [h, m] of [[7, 0], [11, 0], [15, 0]]) {
      const dep = setMinutes(setHours(base, h), m)
      const arr = new Date(dep.getTime() + routes[0].durationMinutes * 60000)
      tripsData.push({ routeId: routes[0].id, busId: buses[0].id, departsAt: dep, arrivesAt: arr, basePrice: 6 })
    }
  }

  for (let day = 0; day < 7; day++) {
    const base = addDays(now, day)
    for (const [h, m] of [[8, 0], [12, 30]]) {
      const dep = setMinutes(setHours(base, h), m)
      const arr = new Date(dep.getTime() + routes[1].durationMinutes * 60000)
      tripsData.push({ routeId: routes[1].id, busId: buses[0].id, departsAt: dep, arrivesAt: arr, basePrice: 6 })
    }
  }

  for (let day = 0; day < 7; day++) {
    const base = addDays(now, day)
    for (const [h, m] of [[9, 0], [14, 0]]) {
      const dep = setMinutes(setHours(base, h), m)
      const arr = new Date(dep.getTime() + routes[2].durationMinutes * 60000)
      tripsData.push({ routeId: routes[2].id, busId: buses[1].id, departsAt: dep, arrivesAt: arr, basePrice: 7 })
    }
  }

  // Long-distance routes
  for (let day = 0; day < 7; day++) {
    const dep = setMinutes(setHours(addDays(now, day), 8), 0)
    const arr = new Date(dep.getTime() + routes[3].durationMinutes * 60000)
    tripsData.push({ routeId: routes[3].id, busId: buses[2].id, departsAt: dep, arrivesAt: arr, basePrice: 28 })
  }

  for (let day = 0; day < 7; day++) {
    const dep = setMinutes(setHours(addDays(now, day), 13), 0)
    const arr = new Date(dep.getTime() + routes[4].durationMinutes * 60000)
    tripsData.push({ routeId: routes[4].id, busId: buses[3].id, departsAt: dep, arrivesAt: arr, basePrice: 30 })
  }

  for (let day = 0; day < 7; day++) {
    const dep = setMinutes(setHours(addDays(now, day), 10), 0)
    const arr = new Date(dep.getTime() + routes[5].durationMinutes * 60000)
    tripsData.push({ routeId: routes[5].id, busId: buses[4].id, departsAt: dep, arrivesAt: arr, basePrice: 18 })
  }

  for (let day = 0; day < 7; day++) {
    const dep = setMinutes(setHours(addDays(now, day), 11), 30)
    const arr = new Date(dep.getTime() + routes[6].durationMinutes * 60000)
    tripsData.push({ routeId: routes[6].id, busId: buses[4].id, departsAt: dep, arrivesAt: arr, basePrice: 22 })
  }

  for (let day = 0; day < 7; day++) {
    const dep = setMinutes(setHours(addDays(now, day), 12), 30)
    const arr = new Date(dep.getTime() + routes[7].durationMinutes * 60000)
    tripsData.push({ routeId: routes[7].id, busId: buses[5].id, departsAt: dep, arrivesAt: arr, basePrice: 20 })
  }

  for (let day = 0; day < 7; day++) {
    const dep = setMinutes(setHours(addDays(now, day), 14), 0)
    const arr = new Date(dep.getTime() + routes[8].durationMinutes * 60000)
    tripsData.push({ routeId: routes[8].id, busId: buses[5].id, departsAt: dep, arrivesAt: arr, basePrice: 24 })
  }

  for (let day = 0; day < 7; day++) {
    const dep = setMinutes(setHours(addDays(now, day), 15), 30)
    const arr = new Date(dep.getTime() + routes[9].durationMinutes * 60000)
    tripsData.push({ routeId: routes[9].id, busId: buses[5].id, departsAt: dep, arrivesAt: arr, basePrice: 28 })
  }

  console.log(`Creating ${tripsData.length} trips...`)

  for (const tripData of tripsData) {
    const bus = buses.find((b) => b.id === tripData.busId)!
    const trip = await prisma.trip.create({ data: tripData })

    const seatCodes = buildSeatCodes(bus.busType, bus.totalSeats)
    const seatRows = seatCodes.map((seatCode) => {
      const row = Number(seatCode.slice(0, -1))
      return {
        tripId: trip.id,
        seatCode,
        seatType: row === 1 ? ('PREMIUM' as const) : ('STANDARD' as const),
        isAvailable: true,
      }
    })

    await prisma.seat.createMany({ data: seatRows })
  }

  console.log('Trips and seats created')
  console.log('\nDatabase seeded successfully!')
  console.log('\nTest credentials:')
  console.log('  Admin:    admin@zhitiaturist.com / admin123')
  console.log('  Operator: operator@euroarrivals.com / operator123')
  console.log('  Customer: customer@zhitiaturist.com / customer123')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
