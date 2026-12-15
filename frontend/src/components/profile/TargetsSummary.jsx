import { Alert, Card, CardHeader } from '../ui'

const ITEMS = [
  { key: 'kcal', label: 'Calories', unit: 'kcal' },
  { key: 'protein_g', label: 'Protein', unit: 'g' },
  { key: 'carb_g', label: 'Carbs', unit: 'g' },
  { key: 'fat_g', label: 'Fat', unit: 'g' },
  { key: 'fiber_g', label: 'Fiber', unit: 'g' },
]

// Daily targets + advisories. Used on the onboarding review step and the Profile page.
export default function TargetsSummary({ computed, bare = false }) {
  const body = (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {ITEMS.map(({ key, label, unit }) => (
          <div key={key} className="rounded-2xl bg-sand-50 p-3.5">
            <p className="text-xs text-sand-500">{label}</p>
            <p className="mt-1 font-display text-xl font-bold text-sand-900">
              {computed[key]} <span className="text-sm font-medium text-sand-500">{unit}</span>
            </p>
          </div>
        ))}
      </div>

      {computed.kcal_adjustment_pct !== 0 && (
        <p className="mt-3 text-sm text-sand-500">
          Calories are {Math.abs(computed.kcal_adjustment_pct)}% {computed.kcal_adjustment_pct < 0 ? 'below' : 'above'} your
          estimated maintenance level of {computed.tdee} kcal.
        </p>
      )}

      {computed.advisories.length > 0 && (
        <div className="mt-4 space-y-3">
          {computed.advisories.map((a) => (
            <Alert key={a.code} tone={a.level === 'warn' ? 'warn' : 'info'}>{a.message}</Alert>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-sand-400">
        Targets are general estimates (Mifflin-St Jeor equation with an activity factor). Real needs vary from person to
        person. This is not medical advice.
      </p>
    </>
  )
  if (bare) return body
  return (
    <Card>
      <CardHeader title="Your daily targets" subtitle="Estimated from your details and goal" />
      {body}
    </Card>
  )
}
