import { Link } from 'react-router-dom'
import { ArrowLeft, Inbox } from 'lucide-react'
import { Button, Card, CardHeader, Badge, Input, Alert, EmptyState, Spinner } from '../components/ui'

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]

function Section({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

// Visual reference for the whole team. Visit /design.
export default function DesignSystem() {
  return (
    <div className="page-container py-8">
      <Link to="/" className="mb-4 inline-flex items-center gap-1.5 text-sm text-sand-500 hover:text-sand-800">
        <ArrowLeft className="h-4 w-4" /> Home
      </Link>
      <h1 className="mb-8 text-3xl font-bold">Design system</h1>

      <Section title="Colours">
        <Card>
          {['brand', 'sand'].map((name) => (
            <div key={name} className="mb-4 last:mb-0">
              <p className="mb-2 text-sm font-medium capitalize">{name}</p>
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                {SHADES.map((s) => (
                  <div key={s}>
                    <div className={`h-10 rounded-lg border border-sand-200 bg-${name}-${s}`} />
                    <p className="mt-1 text-center text-[11px] text-sand-500">{s}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Card>
      </Section>

      <Section title="Buttons">
        <Card className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </Card>
      </Section>

      <Section title="Badges and spinner">
        <Card className="flex flex-wrap items-center gap-3">
          <Badge tone="green">Vegetarian</Badge>
          <Badge tone="neutral">Estimate</Badge>
          <Badge tone="warn">Needs confirmation</Badge>
          <Badge tone="danger">Allergen warning</Badge>
          <Badge tone="info">Verified source</Badge>
          <Spinner className="text-brand-700" />
        </Card>
      </Section>

      <Section title="Inputs">
        <Card className="grid gap-4 sm:grid-cols-2">
          <Input label="Height (cm)" placeholder="170" inputMode="numeric" hint="Used for BMI and calorie targets." />
          <Input label="Email" placeholder="you@example.com" error="Enter a valid email address." />
        </Card>
      </Section>

      <Section title="Alerts">
        <div className="space-y-3">
          <Alert tone="info" title="Estimates only">BMI is a screening number, not a diagnosis.</Alert>
          <Alert tone="warn" title="Allergen notice">Photos cannot reveal hidden ingredients. Please verify.</Alert>
          <Alert tone="error" title="Something went wrong">We could not reach the server.</Alert>
          <Alert tone="success" title="Saved">Your meal was added to the diary.</Alert>
        </div>
      </Section>

      <Section title="Cards and empty state">
        <Card>
          <CardHeader title="Card title" subtitle="Supporting text" action={<Badge tone="green">Active</Badge>} />
          <EmptyState icon={Inbox} title="Nothing here yet" description="Empty states explain what will appear and what to do next." />
        </Card>
      </Section>
    </div>
  )
}
