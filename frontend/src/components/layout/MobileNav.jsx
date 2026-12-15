import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LogOut, MoreHorizontal, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useProfile } from '../../context/ProfileContext'
import { NAV_ITEMS, MOBILE_PRIMARY_KEYS } from '../../utils/navigation'
import { cn } from '../../utils/cn'

// Mobile navigation: bottom tab bar with Scan in the centre, plus a "More" sheet.
export default function MobileNav() {
  const [moreOpen, setMoreOpen] = useState(false)
  const { user, logout } = useAuth()
  const { profile } = useProfile()
  const location = useLocation()

  // Close the sheet whenever the page changes.
  useEffect(() => setMoreOpen(false), [location.pathname])

  const primary = MOBILE_PRIMARY_KEYS.map((k) => NAV_ITEMS.find((i) => i.key === k))
  const secondary = NAV_ITEMS.filter((i) => !MOBILE_PRIMARY_KEYS.includes(i.key))

  return (
    <>
      <nav
        aria-label="Main"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-white/95 backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5 items-end px-2">
          {primary.slice(0, 2).map((item) => <Tab key={item.key} item={item} />)}

          {/* Centre scan button, raised */}
          <li className="flex justify-center">
            <NavLink
              to="/app/scan"
              aria-label="Scan food"
              className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand-800 text-white shadow-lift ring-4 ring-white"
            >
              <ScanIcon />
            </NavLink>
          </li>

          {primary.slice(3).map((item) => <Tab key={item.key} item={item} />)}

          <li>
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium text-sand-500"
            >
              <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
              More
            </button>
          </li>
        </ul>
      </nav>

      <AnimatePresence>
        {moreOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="More pages">
            <motion.div
              className="absolute inset-0 bg-sand-900/40"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              className="safe-bottom absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-5 shadow-lift"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold">More</h2>
                <button
                  type="button" onClick={() => setMoreOpen(false)} aria-label="Close"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-sand-500 hover:bg-sand-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {secondary.map(({ key, label, path, icon: Icon }) => (
                  <NavLink
                    key={key} to={path}
                    className="flex h-16 items-center gap-3 rounded-2xl border border-sand-200 px-4 text-sm font-medium text-sand-800 hover:bg-sand-50"
                  >
                    <Icon className="h-5 w-5 text-brand-700" aria-hidden="true" />
                    {label}
                  </NavLink>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-sand-200 pt-4">
                <p className="min-w-0 truncate text-sm text-sand-500">{profile?.name || user?.email}</p>
                <button
                  type="button" onClick={logout}
                  className="flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-medium text-sand-700 hover:bg-sand-100"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

function Tab({ item }) {
  const { label, path, end, icon: Icon } = item
  return (
    <li>
      <NavLink
        to={path} end={end}
        className={({ isActive }) =>
          cn('flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium',
            isActive ? 'text-brand-800' : 'text-sand-500')
        }
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
        {label.split(' ')[0]}
      </NavLink>
    </li>
  )
}

function ScanIcon() {
  // Imported inline to keep the central button self-contained.
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" />
    </svg>
  )
}
