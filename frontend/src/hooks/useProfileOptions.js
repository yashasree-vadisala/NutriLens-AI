import { useEffect, useState } from 'react'
import { profileService } from '../services/profileService'

// Loads the form choices once and keeps them for the session.
let cache = null

export function useProfileOptions() {
  const [options, setOptions] = useState(cache)
  const [error, setError] = useState('')

  useEffect(() => {
    if (cache) return
    profileService
      .options()
      .then((o) => { cache = o; setOptions(o) })
      .catch((e) => setError(e.message))
  }, [])

  return { options, error }
}
