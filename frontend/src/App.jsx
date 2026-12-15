import { Routes, Route } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Onboarding from './pages/Onboarding'
import Profile from './pages/Profile'
import DesignSystem from './pages/DesignSystem'
import Dashboard from './pages/Dashboard'
import ComingSoon from './pages/ComingSoon'
import NotFound from './pages/NotFound'
import { OnboardedRoute, ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards'
import { NAV_ITEMS } from './utils/navigation'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/design" element={<DesignSystem />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/onboarding" element={<Onboarding />} />

        <Route element={<OnboardedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            {/* Every other nav item is a placeholder until its milestone */}
            {NAV_ITEMS.filter((i) => !['dashboard', 'profile'].includes(i.key)).map((item) => (
              <Route key={item.key} path={item.path.replace('/app/', '')} element={<ComingSoon item={item} />} />
            ))}
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
