import { Check } from 'lucide-react'
import { cn } from '../../utils/cn'

// A large tappable card for single-choice questions.
export default function OptionCard({ selected, onClick, title, description, disabled }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex min-h-[64px] w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        selected ? 'border-brand-700 bg-brand-50' : 'border-sand-300 bg-white hover:bg-sand-50',
      )}
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-sand-900">{title}</span>
        {description && <span className="mt-0.5 block text-sm text-sand-500">{description}</span>}
      </span>
      <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full border',
        selected ? 'border-brand-700 bg-brand-700 text-white' : 'border-sand-300')}>
        {selected && <Check className="h-4 w-4" aria-hidden="true" />}
      </span>
    </button>
  )
}
