'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Calendar, Users, ArrowRight, ArrowLeftRight } from 'lucide-react'
import { CITIES } from '@/lib/utils'
import { format } from 'date-fns'

interface SearchFormProps {
  defaultFrom?: string
  defaultTo?: string
  defaultDate?: string
  defaultPassengers?: number
  compact?: boolean
}

export function SearchForm({ defaultFrom = '', defaultTo = '', defaultDate = '', defaultPassengers = 1, compact = false }: SearchFormProps) {
  const router = useRouter()
  const [from, setFrom] = useState(defaultFrom)
  const [to, setTo] = useState(defaultTo)
  const [date, setDate] = useState(defaultDate || format(new Date(), 'yyyy-MM-dd'))
  const [passengers, setPassengers] = useState(Math.min(defaultPassengers, 5))
  const [fromSuggestions, setFromSuggestions] = useState<string[]>([])
  const [toSuggestions, setToSuggestions] = useState<string[]>([])

  const filterCities = (query: string) =>
    CITIES.filter((c) => c.toLowerCase().startsWith(query.toLowerCase()) && c !== query)

  const handleSwap = () => {
    setFrom(to)
    setTo(from)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!from || !to || !date) return
    router.push(`/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&passengers=${passengers}`)
  }

  if (compact) {
    return (
      <form onSubmit={handleSearch} className="flex flex-wrap gap-3 items-end bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="relative flex-1 min-w-36">
          <label className="block text-xs text-gray-500 mb-1 font-medium">From</label>
          <input
            className="input text-sm py-2.5"
            value={from}
            onChange={(e) => { setFrom(e.target.value); setFromSuggestions(filterCities(e.target.value)) }}
            placeholder="Origin city"
            required
          />
          {fromSuggestions.length > 0 && (
            <div className="absolute z-20 w-full bg-white border border-gray-100 rounded-xl shadow-lg mt-1">
              {fromSuggestions.map((c) => (
                <button key={c} type="button" className="block w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors" onClick={() => { setFrom(c); setFromSuggestions([]) }}>{c}</button>
              ))}
            </div>
          )}
        </div>
        <button type="button" onClick={handleSwap} className="p-2.5 rounded-lg hover:bg-gray-100 transition-colors mb-0.5">
          <ArrowLeftRight className="w-4 h-4 text-gray-500" />
        </button>
        <div className="relative flex-1 min-w-36">
          <label className="block text-xs text-gray-500 mb-1 font-medium">To</label>
          <input
            className="input text-sm py-2.5"
            value={to}
            onChange={(e) => { setTo(e.target.value); setToSuggestions(filterCities(e.target.value)) }}
            placeholder="Destination city"
            required
          />
          {toSuggestions.length > 0 && (
            <div className="absolute z-20 w-full bg-white border border-gray-100 rounded-xl shadow-lg mt-1">
              {toSuggestions.map((c) => (
                <button key={c} type="button" className="block w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors" onClick={() => { setTo(c); setToSuggestions([]) }}>{c}</button>
              ))}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-36">
          <label className="block text-xs text-gray-500 mb-1 font-medium">Date</label>
          <input type="date" className="input text-sm py-2.5" value={date} min={format(new Date(), 'yyyy-MM-dd')} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <button type="submit" className="btn-primary py-2.5 px-5 text-sm">Search</button>
      </form>
    )
  }

  return (
    <form onSubmit={handleSearch} className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 w-full max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        {/* From */}
        <div className="relative lg:col-span-1">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <MapPin className="inline w-4 h-4 mr-1 text-primary-600" />From
          </label>
          <input
            className="input"
            value={from}
            onChange={(e) => { setFrom(e.target.value); setFromSuggestions(filterCities(e.target.value)) }}
            onBlur={() => setTimeout(() => setFromSuggestions([]), 200)}
            placeholder="Departure city"
            required
          />
          {fromSuggestions.length > 0 && (
            <div className="absolute z-20 w-full bg-white border border-gray-100 rounded-xl shadow-xl mt-1">
              {fromSuggestions.map((c) => (
                <button key={c} type="button" className="flex items-center gap-2 w-full text-left px-4 py-3 text-sm hover:bg-primary-50 hover:text-primary-700 transition-colors" onClick={() => { setFrom(c); setFromSuggestions([]) }}>
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />{c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Swap button + To */}
        <div className="relative lg:col-span-1">
          <button
            type="button"
            onClick={handleSwap}
            className="absolute -left-5 top-8 z-10 w-8 h-8 bg-white border-2 border-gray-200 rounded-full hidden lg:flex lg:items-center lg:justify-center hover:border-primary-400 hover:text-primary-600 transition-all shadow-sm"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <MapPin className="inline w-4 h-4 mr-1 text-primary-600" />To
          </label>
          <input
            className="input"
            value={to}
            onChange={(e) => { setTo(e.target.value); setToSuggestions(filterCities(e.target.value)) }}
            onBlur={() => setTimeout(() => setToSuggestions([]), 200)}
            placeholder="Arrival city"
            required
          />
          {toSuggestions.length > 0 && (
            <div className="absolute z-20 w-full bg-white border border-gray-100 rounded-xl shadow-xl mt-1">
              {toSuggestions.map((c) => (
                <button key={c} type="button" className="flex items-center gap-2 w-full text-left px-4 py-3 text-sm hover:bg-primary-50 hover:text-primary-700 transition-colors" onClick={() => { setTo(c); setToSuggestions([]) }}>
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />{c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <Calendar className="inline w-4 h-4 mr-1 text-primary-600" />Date
          </label>
          <input
            type="date"
            className="input"
            value={date}
            min={format(new Date(), 'yyyy-MM-dd')}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        {/* Passengers */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            <Users className="inline w-4 h-4 mr-1 text-primary-600" />Passengers
          </label>
          <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
            <button type="button" onClick={() => setPassengers(Math.max(1, passengers - 1))} className="px-4 py-3 hover:bg-gray-50 font-bold text-gray-600 transition-colors">−</button>
            <span className="flex-1 text-center font-semibold text-gray-800">{passengers}</span>
            <button type="button" onClick={() => setPassengers(Math.min(5, passengers + 1))} className="px-4 py-3 hover:bg-gray-50 font-bold text-gray-600 transition-colors">+</button>
          </div>
        </div>
      </div>

      <button type="submit" className="w-full mt-5 btn-primary flex items-center justify-center gap-2 py-4 text-base">
        Search Trips <ArrowRight className="w-5 h-5" />
      </button>
    </form>
  )
}
