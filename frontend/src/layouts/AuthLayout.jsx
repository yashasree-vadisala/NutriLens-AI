import { Link } from 'react-router-dom'
import Logo from '../components/layout/Logo'

// Centered card used by Login and Register.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="safe-top safe-bottom flex min-h-screen flex-col items-center bg-sand-50 px-4 py-8 sm:justify-center">
      <Link to="/" className="mb-8"><Logo /></Link>
      <div className="w-full max-w-md rounded-xl2 border border-sand-200 bg-white p-6 shadow-soft sm:p-8">
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-sand-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-6 text-sm text-sand-500">{footer}</p>
    </div>
  )
}
