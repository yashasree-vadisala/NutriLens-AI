import { Routes, Route } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Landing from './pages/Landing'
import DesignSystem from './pages/DesignSystem'
import Dashboard from './pages/Dashboard'
import ComingSoon from './pages/ComingSoon'
import NotFound from './pages/NotFound'
import { NAV_ITEMS } from './utils/navigation'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/design" element={<DesignSystem />} />

      <Route path="/app" element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        {/* Every other nav item is a placeholder until its milestone */}
        {NAV_ITEMS.filter((i) => i.key !== 'dashboard').map((item) => (
          <Route key={item.key} path={item.path.replace('/app/', '')} element={<ComingSoon item={item} />} />
        ))}
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
