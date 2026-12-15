import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from './ui'

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center text-brand-700">
      <Spinner label="Checking your session" />
    </div>
  )
}

// Only logged-in users may see these routes.
export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <FullScreenLoader />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

// Login / register pages: logged-in users are sent to the app instead.
export function PublicOnlyRoute() {
  const { user, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (user) return <Navigate to="/app" replace />
  return <Outlet />
}

// Logged-in users who have not finished onboarding are sent to the onboarding wizard.
export function OnboardedRoute() {
  const { user } = useAuth()
  if (!user?.onboarding_complete) return <Navigate to="/onboarding" replace />
  return <Outlet />
}
