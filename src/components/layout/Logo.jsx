import { Leaf } from 'lucide-react'
import { cn } from '../../utils/cn'

export default function Logo({ className, light = false }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-800 text-white">
        <Leaf className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className={cn('font-display text-lg font-bold tracking-tight', light ? 'text-white' : 'text-sand-900')}>
        NutriLens <span className="text-brand-600">AI</span>
      </span>
    </span>
  )
}
