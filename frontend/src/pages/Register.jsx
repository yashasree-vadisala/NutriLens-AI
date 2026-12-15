import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Input, PasswordInput } from '../components/ui'
import AuthLayout from '../layouts/AuthLayout'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, passwordProblem } from '../utils/validation'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.'
    const pwProblem = passwordProblem(form.password)
    if (pwProblem) next.password = pwProblem
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.'
    setErrors(next)
    setServerError('')
    if (Object.keys(next).length) return

    setSubmitting(true)
    try {
      await register(form.email.trim(), form.password)
      navigate('/app', { replace: true }) // new users are redirected to /onboarding by OnboardedRoute
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute. You will set up your health profile next."
      footer={<>Already registered? <Link to="/login" className="font-medium text-brand-700 hover:underline">Log in</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && <Alert tone="error">{serverError}</Alert>}
        <Input label="Email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com"
          value={form.email} onChange={set('email')} error={errors.email} />
        <PasswordInput label="Password" autoComplete="new-password" placeholder="At least 8 characters"
          hint="8 to 72 characters, with a letter and a number."
          value={form.password} onChange={set('password')} error={errors.password} />
        <PasswordInput label="Confirm password" autoComplete="new-password" placeholder="Repeat your password"
          value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        <Button type="submit" size="lg" className="w-full" loading={submitting}>Create account</Button>
      </form>
    </AuthLayout>
  )
}
