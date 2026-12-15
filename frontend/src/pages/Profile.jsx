import { useState } from 'react'
import { Pencil, Scale } from 'lucide-react'
import { Alert, Button, Card, CardHeader, Input, Spinner } from '../components/ui'
import ProfileWizard from '../components/onboarding/ProfileWizard'
import BmiCard from '../components/profile/BmiCard'
import TargetsSummary from '../components/profile/TargetsSummary'
import PageHeader from './PageHeader'
import { useProfile } from '../context/ProfileContext'
import { useProfileOptions } from '../hooks/useProfileOptions'
import { profileService } from '../services/profileService'
import { formatDate, labelFor } from '../utils/format'

export default function Profile() {
  const { profile, setProfile, loading, error } = useProfile()
  const { options, error: optionsError } = useProfileOptions()
  const [editing, setEditing] = useState(false)

  if (error || optionsError) return <Alert tone="error">{error || optionsError}</Alert>
  if (loading || !profile || !options) {
    return <div className="flex justify-center py-20 text-brand-700"><Spinner label="Loading profile" /></div>
  }

  if (editing) {
    return (
      <>
        <PageHeader title="Edit profile" subtitle="Update your details. Your targets are recalculated when you save." />
        <Card className="max-w-2xl">
          <ProfileWizard
            options={options}
            initial={profile}
            submitLabel="Save changes"
            onCancel={() => setEditing(false)}
            onSubmit={async (payload) => {
              setProfile(await profileService.update(payload))
              setEditing(false)
            }}
          />
        </Card>
      </>
    )
  }

  const list = (values, opts) => (values.length ? values.map((v) => labelFor(opts, v)).join(', ') : 'None')
  const details = [
    ['Age', profile.age],
    ['Height', `${profile.height_cm} cm`],
    ['Weight', `${profile.weight_kg} kg`],
    ['Diet', labelFor(options.diet_types, profile.diet_type)],
    ['Activity', labelFor(options.activity_levels, profile.activity_level)],
    ['Goal', labelFor(options.goals, profile.goal)],
    ['Restrictions', list(profile.restrictions, options.restrictions)],
    ['Allergies', list(profile.allergies, options.allergies)],
    ['Preferences', list(profile.preferences, options.preferences)],
  ]

  return (
    <>
      <PageHeader
        title={profile.name}
        subtitle="Your profile and personalised targets"
        action={<Button variant="secondary" onClick={() => setEditing(true)}><Pencil className="h-4 w-4" /> Edit profile</Button>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <TargetsSummary computed={profile.computed} />
          <WeightCard profile={profile} onUpdated={setProfile} />
        </div>
        <div className="space-y-4">
          <BmiCard computed={profile.computed} />
          <Card>
            <CardHeader title="Your details" />
            <dl className="divide-y divide-sand-200">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-sand-500">{k}</dt>
                  <dd className="text-right font-medium text-sand-900">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </>
  )
}

function WeightCard({ profile, onUpdated }) {
  const [value, setValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null) // {tone, text}

  async function submit(e) {
    e.preventDefault()
    const kg = Number(value)
    if (!(kg >= 25 && kg <= 300)) return setMessage({ tone: 'error', text: 'Enter a weight between 25 and 300 kg.' })
    setSaving(true)
    setMessage(null)
    try {
      onUpdated(await profileService.update({ weight_kg: kg }))
      setValue('')
      setMessage({ tone: 'success', text: 'Weight saved and targets recalculated.' })
    } catch (err) {
      setMessage({ tone: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  const history = [...profile.weight_history].reverse().slice(0, 5)

  return (
    <Card>
      <CardHeader title="Update weight" subtitle="Your targets update with your weight." />
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input className="flex-1" label="New weight (kg)" type="number" inputMode="decimal" placeholder={String(profile.weight_kg)}
          value={value} onChange={(e) => setValue(e.target.value)} />
        <Button type="submit" loading={saving}><Scale className="h-4 w-4" /> Save weight</Button>
      </form>
      {message && <Alert tone={message.tone} className="mt-3">{message.text}</Alert>}

      <h4 className="mt-5 text-sm font-semibold">Recent entries</h4>
      <ul className="mt-2 divide-y divide-sand-200 text-sm">
        {history.map((w, i) => (
          <li key={i} className="flex justify-between py-2">
            <span className="text-sand-500">{formatDate(w.date)}</span>
            <span className="font-medium">{w.weight_kg} kg</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
