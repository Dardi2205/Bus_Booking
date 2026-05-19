import Link from 'next/link'
import { Bus, Mail, Phone, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-white mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Bus className="w-5 h-5 text-white" />
              </div>
              Zhitia Turist
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your trusted bus network from Kosovo through Serbia to Slovenia and Italy. Reserve now, pay from your bank.
            </p>
            <div className="flex gap-3 mt-5">
              {['FB', 'TW', 'IG'].map((s) => (
                <div key={s} className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-xs font-bold text-gray-300 hover:bg-primary-600 hover:text-white cursor-pointer transition-colors">
                  {s}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Popular Routes</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                ['Prizren → Suhareka', '/search?from=Prizren&to=Suhareka'],
                ['Suhareka → Malisheva', '/search?from=Suhareka&to=Malisheva'],
                ['Malisheva → Prishtina', '/search?from=Malisheva&to=Prishtina'],
                ['Prishtina → Lublanje', '/search?from=Prishtina&to=Lublanje'],
                ['Prishtina → Trieste', '/search?from=Prishtina&to=Trieste'],
                ['Prishtina → Munchen', '/search?from=Prishtina&to=Munchen'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                ['About Us', '#'],
                ['Support', '#'],
                ['Bank Payment Info', '#'],
                ['Terms of Service', '#'],
                ['Privacy Policy', '#'],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary-400" />
                zhitia-turist@hotmail.com
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary-400" />
                +383 44 135 228
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary-400 mt-0.5" />
                Pristina, Kosovo
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p>© 2026 Zhitia Turist. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Bank payment available</span>
            <span className="font-semibold text-gray-300">Pay from your bank</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
