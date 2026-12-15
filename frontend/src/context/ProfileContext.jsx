import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import { profileService } from '../services/profileService'

const ProfileContext = createContext(null)

// Loads the dietary profile once the user is logged in and has finished onboarding.
export function ProfileProvider({ children }) {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const userId = user?.id
  const onboarded = user?.onboarding_complete

  useEffect(() => {
    if (!userId || !onboarded) {
      setProfile(null)
      return
    }
    setLoading(true)
    setError('')
    profileService
      .get()
      .then(setProfile)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [userId, onboarded])

  const value = useMemo(() => ({ profile, setProfile, loading, error }), [profile, loading, error])
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

export function useProfile() {
  const ctx = useContext(ProfileContext)
  if (!ctx) throw new Error('useProfile must be used inside <ProfileProvider>')
  return ctx
}
