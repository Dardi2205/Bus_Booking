'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import { Bus, Menu, X, User, LogOut, LayoutDashboard, ChevronDown, Ticket } from 'lucide-react'

export function Navbar() {
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
         
         <h2 style={{ fontFamily: "'Georgia', 'Helvetica Neue', Arial, sans-serif" }}>Zhitia Turist</h2>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/search" className="text-gray-600 hover:text-primary-600 transition-colors font-medium text-sm">
              Find Trips
            </Link>
            {session?.user.role === 'ADMIN' && (
              <Link href="/admin/dashboard" className="text-gray-600 hover:text-primary-600 transition-colors font-medium text-sm">
                Admin Panel
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors bg-gray-50 px-4 py-2 rounded-xl"
                >
                  <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {session.user.name?.[0]?.toUpperCase()}
                  </div>
                  {session.user.name?.split(' ')[0]}
                  <ChevronDown className="w-4 h-4" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 animate-fade-in">
                    <Link
                      href="/account"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Ticket className="w-4 h-4" /> My Bookings
                    </Link>
                    <Link
                      href="/account"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <User className="w-4 h-4" /> My Account
                    </Link>
                    {session.user.role === 'ADMIN' && (
                      <Link
                        href="/admin/dashboard"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Panel
                      </Link>
                    )}
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/auth/login" className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors px-4 py-2">
                  Sign In
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm py-2 px-5">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 space-y-2 animate-slide-up">
            <Link href="/search" className="block px-4 py-2.5 text-gray-700 hover:bg-gray-50 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
              Find Trips
            </Link>
            {session ? (
              <>
                <Link href="/account" className="block px-4 py-2.5 text-gray-700 hover:bg-gray-50 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
                  My Bookings
                </Link>
                <Link href="/account" className="block px-4 py-2.5 text-gray-700 hover:bg-gray-50 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
                  My Account
                </Link>
                {session.user.role === 'ADMIN' && (
                  <Link href="/admin/dashboard" className="block px-4 py-2.5 text-gray-700 hover:bg-gray-50 rounded-lg font-medium" onClick={() => setMenuOpen(false)}>
                    Admin Panel
                  </Link>
                )}
                <button onClick={() => signOut({ callbackUrl: '/' })} className="block w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-lg font-medium">
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-3 px-4 pt-2">
                <Link href="/auth/login" className="btn-secondary flex-1 text-center text-sm py-2.5" onClick={() => setMenuOpen(false)}>
                  Sign In
                </Link>
                <Link href="/auth/register" className="btn-primary flex-1 text-center text-sm py-2.5" onClick={() => setMenuOpen(false)}>
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
