import { Link } from 'react-router-dom'
import { ScanLine, HeartPulse, Languages, MessageCircle, ArrowRight } from 'lucide-react'
import { Button, Card, Badge } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import Logo from '../components/layout/Logo'

const FEATURES = [
  { icon: ScanLine, title: 'Food scanner', text: 'Photograph a meal and review each detected item, with confidence shown honestly.' },
  { icon: HeartPulse, title: 'NutriMatch', text: 'See how a meal fits your own goals, preferences and dietary restrictions.' },
  { icon: Languages, title: 'Built for Indian meals', text: 'A catalogue designed around regional dishes and multi-item thalis.' },
  { icon: MessageCircle, title: 'AI nutrition coach', text: 'Answers grounded in verified food data, not guessed numbers.' },
]

export default function Landing() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen bg-sand-50">
      <header className="page-container flex h-16 items-center justify-between">
        <Logo />
        {user ? (
          <Button as={Link} to="/app" variant="secondary" size="sm">Open app</Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button as={Link} to="/login" variant="ghost" size="sm">Log in</Button>
            <Button as={Link} to="/register" size="sm">Sign up</Button>
          </div>
        )}
      </header>

      <section className="page-container py-12 text-center sm:py-20">
        <Badge tone="green">Final-year B.Tech project &middot; in development</Badge>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
          Scan. Understand. <span className="text-brand-700">Eat Smarter.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-sand-600 sm:text-lg">
          AI-powered food recognition and personalised nutrition analysis, with a focus on Indian cuisine.
        </p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Button as={Link} to={user ? '/app' : '/register'} size="lg">
            {user ? 'Open the app' : 'Get started'} <ArrowRight className="h-4 w-4" />
          </Button>
          <Button as={Link} to="/design" variant="secondary" size="lg">View design system</Button>
        </div>
      </section>

      <section className="page-container pb-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <Card key={title}>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-sand-500">{text}</p>
            </Card>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-sand-400">
          NutriLens AI provides estimates for general information. It is not medical advice.
        </p>
      </section>
    </div>
  )
}
