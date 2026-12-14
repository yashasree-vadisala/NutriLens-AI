import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Sidebar from '../components/layout/Sidebar'
import MobileNav from '../components/layout/MobileNav'
import Logo from '../components/layout/Logo'

// Shell for every logged-in page:
//   desktop (lg+): fixed sidebar on the left
//   mobile/tablet: slim top bar + bottom tab bar
export default function AppLayout() {
  const location = useLocation()
  return (
    <div className="min-h-screen bg-sand-50">
      <Sidebar />

      <header className="safe-top sticky top-0 z-30 border-b border-sand-200 bg-white/90 backdrop-blur lg:hidden">
        <div className="page-container flex h-14 items-center">
          <Logo />
        </div>
      </header>

      <main className="pb-28 lg:ml-64 lg:pb-12">
        <motion.div
          key={location.pathname}
          className="page-container py-6 lg:py-10"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Outlet />
        </motion.div>
      </main>

      <MobileNav />
    </div>
  )
}
