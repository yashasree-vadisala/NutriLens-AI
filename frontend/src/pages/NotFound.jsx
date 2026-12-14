import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { Button, EmptyState } from '../components/ui'

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-sand-50 px-4">
      <EmptyState
        icon={SearchX}
        title="Page not found"
        description="The page you are looking for does not exist."
        action={<Button as={Link} to="/">Back to home</Button>}
      />
    </div>
  )
}
