import { ApiError, request } from './api'

export const profileService = {
  options: () => request('/api/profile/options', { auth: false }),
  // Returns null (instead of throwing) when the user has no profile yet.
  async get() {
    try {
      return await request('/api/profile')
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null
      throw err
    }
  },
  create: (data) => request('/api/profile', { method: 'POST', body: data }),
  update: (patch) => request('/api/profile', { method: 'PATCH', body: patch }),
  calculate: (data) => request('/api/profile/calculate', { method: 'POST', body: data }),
}
