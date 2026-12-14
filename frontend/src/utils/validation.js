// Client-side checks. The backend repeats them, so these are only for faster feedback.
export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())

export function passwordProblem(v) {
  if (v.length < 8) return 'Use at least 8 characters.'
  if (new TextEncoder().encode(v).length > 72) return 'Use at most 72 characters.'
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Include at least one letter and one number.'
  return ''
}
