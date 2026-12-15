import { Navigate, useNavigate } from 'react-router-dom'
import { Alert, Spinner } from '../components/ui'
import Logo from '../components/layout/Logo'
import ProfileWizard from '../components/onboarding/ProfileWizard'
import { useAuth } from '../context/AuthContext'
import { useProfile } from '../context/ProfileContext'
import { useProfileOptions } from '../hooks/useProfileOptions'
import { profileService } from '../services/profileService'

export default function Onboarding() {
  const { user, refreshUser } = useAuth()
  const { setProfile } = useProfile()
  const { options, error } = useProfileOptions()
  const navigate = useNavigate()

  if (user?.onboarding_complete) return <Navigate to="/app" replace />

  async function handleSubmit(payload) {
    const created = await profileService.create(payload)
    setProfile(created)
    await refreshUser() // flips onboarding_complete so the app routes unlock
    navigate('/app', { replace: true })
  }

  return (
    <div className="safe-top safe-bottom min-h-screen bg-sand-50 px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="rounded-xl2 border border-sand-200 bg-white p-5 shadow-soft sm:p-8">
          {error && <Alert tone="error">{error}</Alert>}
          {!options && !error && (
            <div className="flex justify-center py-16 text-brand-700"><Spinner label="Loading" /></div>
          )}
          {options && (
            <ProfileWizard options={options} submitLabel="Save and start" onSubmit={handleSubmit} />
          )}
        </div>
      </div>
    </div>
  )
}
