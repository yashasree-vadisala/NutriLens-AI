import { Card, Badge, EmptyState } from '../components/ui'
import PageHeader from './PageHeader'

// Honest placeholder for features that are not built yet.
export default function ComingSoon({ item }) {
  const Icon = item.icon
  return (
    <>
      <PageHeader title={item.label} subtitle={item.description} />
      <Card>
        <EmptyState
          icon={Icon}
          title="Not built yet"
          description={`This page is planned for Milestone ${item.milestone}. Nothing here is mock data.`}
          action={<Badge tone="neutral">Milestone {item.milestone}</Badge>}
        />
      </Card>
    </>
  )
}
