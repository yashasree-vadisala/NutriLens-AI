import { NavLink } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useProfile } from '../../context/ProfileContext'
import { NAV_ITEMS } from '../../utils/navigation'
import { cn } from '../../utils/cn'
import Logo from './Logo'

// Desktop navigation (shown from the `lg` breakpoint upward).
export default function Sidebar() {
  const { user, logout } = useAuth()
  const { profile } = useProfile()
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sand-200 bg-white lg:flex">
      <div className="px-6 py-6">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Main">
        {NAV_ITEMS.map(({ key, label, path, end, icon: Icon }) => (
          <NavLink
            key={key}
            to={path}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                isActive ? 'bg-brand-50 text-brand-800' : 'text-sand-600 hover:bg-sand-100 hover:text-sand-900',
              )
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-sand-200 p-3">
        <p className="truncate px-3 pb-2 text-xs text-sand-500" title={user?.email}>{profile?.name || user?.email}</p>
        <button
          type="button" onClick={logout}
          className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-sand-600 hover:bg-sand-100 hover:text-sand-900"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" /> Log out
        </button>
        <p className="px-3 pt-2 text-xs leading-relaxed text-sand-400">Estimates only. Not medical advice.</p>
      </div>
    </aside>
  )
}
