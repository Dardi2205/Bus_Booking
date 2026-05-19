import { format, formatDistance } from 'date-fns'
import { Rows } from 'lucide-react'

/* =========================
   FORMATTERS
========================= */

export function formatPrice(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

function safeDate(date: Date | string | null | undefined): Date | null {
  if (!date) return null
  const d = new Date(date)
  if (isNaN(d.getTime())) return null
  return d
}

export function formatDateTime(date: Date | string | null | undefined): string {
  const d = safeDate(date)
  return d ? format(d, 'MMM dd, yyyy HH:mm') : '—'
}

export function formatTime(date: Date | string | null | undefined): string {
  const d = safeDate(date)
  return d ? format(d, 'HH:mm') : '—'
}

export function formatDate(date: Date | string | null | undefined): string {
  const d = safeDate(date)
  return d ? format(d, 'MMM dd, yyyy') : '—'
}

export function formatDuration(minutes: number): string {
  if (!minutes || minutes <= 0) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

export function formatRelative(date: Date | string | null | undefined): string {
  const d = safeDate(date)
  return d ? formatDistance(d, new Date(), { addSuffix: true }) : '—'
}

/* =========================
   SEAT AVAILABILITY
========================= */

export function isSeatAvailable(seat: {
  isAvailable: boolean
  lockedUntil?: Date | string | null
}): boolean {
  if (!seat.isAvailable) return false
  if (!seat.lockedUntil) return true

  const lockedUntilDate = new Date(seat.lockedUntil)
  return lockedUntilDate <= new Date()
}

/* =========================
   DOUBLE DECKER LAYOUT
========================= */

export function getDoubleDeckerLayout(totalSeats: number) {
  const lowerRowsTemplate: Array<{ cols: string[]; type: string }> = [
    // front stairs row: no seats on this lower deck row
    { cols: [], type: 'frontStairs' },

    // side table row 1
   

    // full passenger row 1
    { cols: ['A', 'B', 'C', 'D'], type: 'main' },
    { cols: ['A', 'B', 'C', 'D'], type: 'main' },
    { cols: ['A', 'B', 'C', 'D'], type: 'main' },
    { cols: ['A', 'B', 'C', 'D'], type: 'main' },
  { cols: [], type: 'frontStairs' },
   
  ]

  const lowerDeckCapacity = lowerRowsTemplate.reduce((acc, row) => acc + row.cols.length, 0)
  const upperDeckSeats = Math.max(totalSeats - lowerDeckCapacity, 0)

  // Upper deck rows are the remaining seats after the lower deck layout.
  // To change the upper deck, modify the row count calculation below.
  const upperDeckRows = Math.ceil(upperDeckSeats / 4)
  const lowerDeckRowStart = upperDeckRows + 1

  const upperRows = Array.from({ length: upperDeckRows }, (_, i) => i + 1)
  const lowerRows = lowerRowsTemplate.map((def, index) => ({
    row: lowerDeckRowStart + index,
    cols: def.cols,
    type: def.type,
  }))

  return { upperRows, lowerRows }
}

/* =========================
   SEAT CODE GENERATION
========================= */

export function buildSeatCodes(busType: string, totalSeats: number) {
  const normalizedType = busType?.toUpperCase() || 'STANDARD'
  const hasUpperDeck = normalizedType === 'LUXURY' || normalizedType.includes('DOUBLE')

  if (hasUpperDeck) {
    const { upperRows, lowerRows } = getDoubleDeckerLayout(totalSeats)
    const codes: string[] = []

    for (const row of upperRows) {
      for (const col of ['A', 'B', 'C', 'D']) {
        codes.push(`${row}${col}`)
        if (codes.length >= totalSeats) return codes
      }
    }

    for (const rowDef of lowerRows) {
      for (const col of rowDef.cols) {
        codes.push(`${rowDef.row}${col}`)
        if (codes.length >= totalSeats) return codes
      }
    }

    return codes
  }

  const codes: string[] = []
  let seat = 1

  while (codes.length < totalSeats) {
    const row = Math.ceil(seat / 4)
    const col = ['A', 'B', 'C', 'D'][(seat - 1) % 4]
    codes.push(`${row}${col}`)
    seat++
  }

  return codes
}

/* =========================
   HELPERS
========================= */

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

/* =========================
   DATA
========================= */

export const CITIES = [
  'Prizren',
  'Suhareka',
  'Malisheva',
  'Prishtina',
  'Belgrade',
  'Zagreb',
  'Kranj',
  'Koper',
  'Ljubljana',
  'Trieste',
  'Venice',
  'Milan',
]

export const PLATFORM_FEE =
  Number(process.env.PLATFORM_FEE_PERCENT ?? 12) / 100

export function calcPlatformFee(amount: number): number {
  return Math.round(amount * PLATFORM_FEE * 100) / 100
}

export function calcOperatorPayout(amount: number): number {
  return Math.round(amount * (1 - PLATFORM_FEE) * 100) / 100
}