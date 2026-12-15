import { Badge, Card, CardHeader } from '../ui'
import { prettify } from '../../utils/format'

const TONES = { underweight: 'info', healthy: 'green', overweight: 'warn', obese: 'warn' }

export default function BmiCard({ computed }) {
  const { bmi, bmi_category: category, bmi_scale: scale } = computed
  return (
    <Card>
      <CardHeader title="BMI" subtitle={`${scale} scale`} />
      <div className="flex items-center gap-3">
        <p className="font-display text-4xl font-extrabold text-sand-900">{bmi}</p>
        {category && <Badge tone={TONES[category]}>{prettify(category)}</Badge>}
      </div>
      <p className="mt-3 text-sm text-sand-500">
        {category
          ? 'Healthy range on this scale: 18.5 to 22.9.'
          : 'A BMI category is not shown for under-18s, because it needs growth charts for your age.'}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-sand-400">
        BMI is a screening number, not a diagnosis. It does not measure muscle, bone or body fat.
      </p>
    </Card>
  )
}
