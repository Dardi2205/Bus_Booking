'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, BookOpen, ChevronRight, Menu, CalendarDays, Route, Truck } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const links = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/routes', icon: Route, label: 'Routes' },
  { href: '/admin/buses', icon: Truck, label: 'Buses' },
  { href: '/admin/trips', icon: CalendarDays, label: 'Trips' },
  { href: '/admin/bookings', icon: BookOpen, label: 'All Bookings' },
  { href: '/admin/users', icon: Users, label: 'Users' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={cn(
      'bg-gray-900 text-white transition-all duration-300 flex flex-col min-h-screen sticky top-0',
      collapsed ? 'w-16' : 'w-64'
    )}>
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        {!collapsed && (
          <span className="font-bold text-sm text-gray-300 uppercase tracking-wider">Admin Panel</span>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-gray-700 transition-colors ml-auto">
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>
      <nav className="flex-1 py-4">
        {links.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 transition-all duration-150 text-sm font-medium',
                active ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800',
                collapsed && 'justify-center px-0'
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && label}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-gray-700">
        <Link href="/" className={cn('text-xs text-gray-500 hover:text-gray-300 transition-colors', collapsed ? 'hidden' : 'block')}>
          ← Back to Zhitia Turist
        </Link>
      </div>
    </aside>
  )
}
