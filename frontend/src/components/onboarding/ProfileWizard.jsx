import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Alert, Button, Input, Spinner } from '../ui'
import OptionCard from './OptionCard'
import ChipSelect from './ChipSelect'
import TargetsSummary from '../profile/TargetsSummary'
import BmiCard from '../profile/BmiCard'
import { profileService } from '../../services/profileService'
import { labelFor } from '../../utils/format'
import { cn } from '../../utils/cn'

const EMPTY = {
  name: '', age: '', gender: '', height_cm: '', weight_kg: '', diet_type: '', activity_level: '',
  restrictions: [], allergies: [], goal: '', preferences: [],
}

function fromProfile(p) {
  if (!p) return EMPTY
  return { ...EMPTY, ...p, gender: p.gender || '', age: String(p.age), height_cm: String(p.height_cm), weight_kg: String(p.weight_kg) }
}

function toPayload(d) {
  return {
    name: d.name.trim(),
    age: Number(d.age),
    gender: d.gender || null,
    height_cm: Number(d.height_cm),
    weight_kg: Number(d.weight_kg),
    diet_type: d.diet_type,
    activity_level: d.activity_level,
    restrictions: d.restrictions,
    allergies: d.allergies,
    goal: d.goal,
    preferences: d.preferences,
  }
}

const isMinor = (d) => Number(d.age) > 0 && Number(d.age) < 18

// Each step has a title and a validate() that returns an object of error messages.
const STEPS = [
  { id: 'about', title: 'About you', subtitle: 'We use this to personalise your targets.',
    validate: (d) => {
      const e = {}
      if (!d.name.trim()) e.name = 'Enter your name.'
      const age = Number(d.age)
      if (!Number.isInteger(age) || age < 13 || age > 100) e.age = 'Enter an age between 13 and 100.'
      return e
    } },
  { id: 'body', title: 'Height and weight', subtitle: 'Used for BMI and calorie estimates.',
    validate: (d) => {
      const e = {}
      if (!(Number(d.height_cm) >= 100 && Number(d.height_cm) <= 250)) e.height_cm = 'Enter a height between 100 and 250 cm.'
      if (!(Number(d.weight_kg) >= 25 && Number(d.weight_kg) <= 300)) e.weight_kg = 'Enter a weight between 25 and 300 kg.'
      return e
    } },
  { id: 'diet', title: 'Your diet', subtitle: 'What do you usually eat?',
    validate: (d) => (d.diet_type ? {} : { diet_type: 'Choose one option.' }) },
  { id: 'activity', title: 'Activity level', subtitle: 'Think about a typical week.',
    validate: (d) => (d.activity_level ? {} : { activity_level: 'Choose one option.' }) },
  { id: 'restrictions', title: 'Health and dietary restrictions', subtitle: 'Optional. Select anything that applies, or add your own.',
    validate: () => ({}) },
  { id: 'allergies', title: 'Food allergies', subtitle: 'Optional. We will flag these in scanned meals.',
    validate: () => ({}) },
  { id: 'goal', title: 'Your goal', subtitle: 'What would you like to focus on?',
    validate: (d) => (d.goal ? {} : { goal: 'Choose one option.' }) },
  { id: 'preferences', title: 'Nutrition preferences', subtitle: 'Optional. Adjust your targets slightly.',
    validate: () => ({}) },
  { id: 'review', title: 'Review your targets', subtitle: 'Check your details and the targets we estimated.',
    validate: () => ({}) },
]

/**
 * Props:
 *  options   - from GET /api/profile/options
 *  initial   - existing profile (edit mode) or null (onboarding)
 *  submitLabel, onSubmit(payload) -> Promise, onCancel (optional)
 */
export default function ProfileWizard({ options, initial = null, submitLabel, onSubmit, onCancel }) {
  const [data, setData] = useState(() => fromProfile(initial))
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const current = STEPS[step]
  const set = (field) => (e) => setData((d) => ({ ...d, [field]: e.target.value }))
  const setValue = (field, value) => setData((d) => ({ ...d, [field]: value }))
  const minor = isMinor(data)

  const goals = useMemo(
    () => options.goals.filter((g) => !minor || g.minor_allowed),
    [options.goals, minor],
  )

  // If the age says "under 18", clear a goal that is not allowed for minors.
  useEffect(() => {
    if (data.goal && !goals.some((g) => g.value === data.goal)) setValue('goal', '')
  }, [goals]) // eslint-disable-line react-hooks/exhaustive-deps

  function next() {
    const found = current.validate(data)
    setErrors(found)
    if (Object.keys(found).length === 0) setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }
  function back() {
    setErrors({})
    setStep((s) => Math.max(s - 1, 0))
  }

  async function save() {
    setSaving(true)
    setSaveError('')
    try {
      await onSubmit(toPayload(data))
    } catch (err) {
      setSaveError(err.message)
      setSaving(false)
    }
  }

  const isLast = step === STEPS.length - 1
  const percent = Math.round(((step + 1) / STEPS.length) * 100)

  return (
    <div>
      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-sand-500">
          <span>Step {step + 1} of {STEPS.length}</span>
          <span>{percent}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-sand-200" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-brand-700 transition-all duration-300" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <h2 className="text-xl font-bold sm:text-2xl">{current.title}</h2>
      <p className="mt-1 text-sm text-sand-500">{current.subtitle}</p>

      <div className="mt-6">
        {current.id === 'about' && (
          <div className="space-y-4">
            <Input label="Name" autoComplete="given-name" placeholder="Your first name" maxLength={60}
              value={data.name} onChange={set('name')} error={errors.name} />
            <Input label="Age" type="number" inputMode="numeric" min={13} max={100} placeholder="e.g. 21"
              value={data.age} onChange={set('age')} error={errors.age} />
            <div>
              <p className="mb-1.5 text-sm font-medium">Gender <span className="font-normal text-sand-400">(optional)</span></p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Gender">
                {options.genders.map((g) => (
                  <button key={g.value} type="button" role="radio" aria-checked={data.gender === g.value}
                    onClick={() => setValue('gender', data.gender === g.value ? '' : g.value)}
                    className={cn('min-h-[44px] rounded-full border px-4 text-sm font-medium',
                      data.gender === g.value ? 'border-brand-700 bg-brand-800 text-white' : 'border-sand-300 bg-white text-sand-700 hover:bg-sand-50')}>
                    {g.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-sand-400">Only used to refine the calorie equation. If skipped, an average is used.</p>
            </div>
            {minor && (
              <Alert tone="warn" title="You are under 18">
                We will keep things simple: only general goals are available, and a doctor or dietitian is the best guide for your needs.
              </Alert>
            )}
          </div>
        )}

        {current.id === 'body' && (
          <div className="space-y-4">
            <Input label="Height (cm)" type="number" inputMode="decimal" placeholder="e.g. 168"
              value={data.height_cm} onChange={set('height_cm')} error={errors.height_cm} />
            <Input label="Weight (kg)" type="number" inputMode="decimal" placeholder="e.g. 62.5"
              value={data.weight_kg} onChange={set('weight_kg')} error={errors.weight_kg} />
          </div>
        )}

        {current.id === 'diet' && (
          <div role="radiogroup" aria-label="Diet" className="space-y-3">
            {options.diet_types.map((o) => (
              <OptionCard key={o.value} title={o.label} description={o.description}
                selected={data.diet_type === o.value} onClick={() => setValue('diet_type', o.value)} />
            ))}
            {errors.diet_type && <p className="text-sm text-danger-700">{errors.diet_type}</p>}
          </div>
        )}

        {current.id === 'activity' && (
          <div role="radiogroup" aria-label="Activity level" className="space-y-3">
            {options.activity_levels.map((o) => (
              <OptionCard key={o.value} title={o.label} description={o.description}
                selected={data.activity_level === o.value} onClick={() => setValue('activity_level', o.value)} />
            ))}
            {errors.activity_level && <p className="text-sm text-danger-700">{errors.activity_level}</p>}
          </div>
        )}

        {current.id === 'restrictions' && (
          <ChipSelect options={options.restrictions} selected={data.restrictions}
            onChange={(v) => setValue('restrictions', v)} customPlaceholder="Add another (e.g. no mushrooms)" />
        )}

        {current.id === 'allergies' && (
          <ChipSelect options={options.allergies} selected={data.allergies}
            onChange={(v) => setValue('allergies', v)} customPlaceholder="Add another allergy" />
        )}

        {current.id === 'goal' && (
          <div role="radiogroup" aria-label="Goal" className="space-y-3">
            {minor && <Alert tone="info">Weight-change goals are not offered under 18.</Alert>}
            {goals.map((o) => (
              <OptionCard key={o.value} title={o.label} description={o.description}
                selected={data.goal === o.value} onClick={() => setValue('goal', o.value)} />
            ))}
            {errors.goal && <p className="text-sm text-danger-700">{errors.goal}</p>}
          </div>
        )}

        {current.id === 'preferences' && (
          <ChipSelect options={options.preferences} selected={data.preferences}
            onChange={(v) => setValue('preferences', v)} />
        )}

        {current.id === 'review' && <ReviewStep data={data} options={options} />}
      </div>

      {saveError && <Alert tone="error" className="mt-5">{saveError}</Alert>}

      {/* Navigation: stacked full-width buttons on phones, a row on larger screens */}
      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {step > 0 && (
            <Button variant="secondary" onClick={back} disabled={saving}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          )}
          {onCancel && <Button variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>}
        </div>
        {isLast ? (
          <Button size="lg" onClick={save} loading={saving}>{submitLabel}</Button>
        ) : (
          <Button size="lg" onClick={next}>Next <ArrowRight className="h-4 w-4" /></Button>
        )}
      </div>
    </div>
  )
}

// Final step: shows a summary and asks the server to calculate targets (nothing is saved yet).
function ReviewStep({ data, options }) {
  const [computed, setComputed] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    profileService
      .calculate(toPayload(data))
      .then((c) => !cancelled && setComputed(c))
      .catch((e) => !cancelled && setError(e.message))
    return () => { cancelled = true }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const rows = [
    ['Name', data.name],
    ['Age', data.age],
    ['Height / weight', `${data.height_cm} cm / ${data.weight_kg} kg`],
    ['Diet', labelFor(options.diet_types, data.diet_type)],
    ['Activity', labelFor(options.activity_levels, data.activity_level)],
    ['Goal', labelFor(options.goals, data.goal)],
    ['Restrictions', data.restrictions.length ? data.restrictions.map((v) => labelFor(options.restrictions, v)).join(', ') : 'None'],
    ['Allergies', data.allergies.length ? data.allergies.map((v) => labelFor(options.allergies, v)).join(', ') : 'None'],
  ]

  return (
    <div className="space-y-5">
      <dl className="divide-y divide-sand-200 rounded-2xl border border-sand-200">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-sand-500">{k}</dt>
            <dd className="text-right font-medium text-sand-900">{v}</dd>
          </div>
        ))}
      </dl>

      {error && <Alert tone="error">{error}</Alert>}
      {!computed && !error && (
        <div className="flex items-center gap-2 text-sm text-sand-500"><Spinner className="text-brand-700" /> Calculating your targets</div>
      )}
      {computed && (
        <>
          <BmiCard computed={computed} />
          <TargetsSummary computed={computed} />
        </>
      )}
    </div>
  )
}
