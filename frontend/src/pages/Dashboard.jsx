import { Link } from 'react-router-dom'
import { ScanLine, Utensils } from 'lucide-react'
import { Button, Card, CardHeader, EmptyState } from '../components/ui'
import PageHeader from './PageHeader'

const STATS = ['Calories', 'Protein', 'Carbs', 'Fat']

export default function Dashboard() {
  return (
    <>
      <PageHeader
        title="Today"
        subtitle="Your nutrition summary will appear here once you log meals."
        action={
          <Button as={Link} to="/app/scan" className="w-full sm:w-auto">
            <ScanLine className="h-4 w-4" /> Scan a meal
          </Button>
        }
      />

      {/* 2 columns on phones, 4 on tablets and up */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {STATS.map((label) => (
          <Card key={label} className="p-4 sm:p-5">
            <p className="text-sm text-sand-500">{label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-sand-300">&mdash;</p>
            <p className="mt-1 text-xs text-sand-400">No data yet</p>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <CardHeader title="Recent meals" />
        <EmptyState
          icon={Utensils}
          title="No meals logged yet"
          description="Meals you save from the scanner will show up here with their nutrition."
        />
      </Card>
    </>
  )
}
