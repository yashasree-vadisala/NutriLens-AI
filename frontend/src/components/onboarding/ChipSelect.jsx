import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '../ui'
import { cn } from '../../utils/cn'
import { normaliseTag, prettify } from '../../utils/format'

// Multi-select chips with an optional "add your own" box.
export default function ChipSelect({ options, selected, onChange, customPlaceholder }) {
  const [custom, setCustom] = useState('')
  const known = new Set(options.map((o) => o.value))
  const customSelected = selected.filter((v) => !known.has(v))

  const toggle = (value) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value])

  function addCustom(e) {
    e.preventDefault()
    const tag = normaliseTag(custom)
    if (tag && !selected.includes(tag)) onChange([...selected, tag])
    setCustom('')
  }

  const chips = [...options, ...customSelected.map((v) => ({ value: v, label: prettify(v) }))]

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group">
        {chips.map(({ value, label }) => {
          const on = selected.includes(value)
          return (
            <button
              key={value}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(value)}
              className={cn(
                'min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors',
                on ? 'border-brand-700 bg-brand-800 text-white' : 'border-sand-300 bg-white text-sand-700 hover:bg-sand-50',
              )}
            >
              {label}
            </button>
          )
        })}
      </div>

      {customPlaceholder && (
        <form onSubmit={addCustom} className="mt-4 flex gap-2">
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            maxLength={40}
            placeholder={customPlaceholder}
            aria-label={customPlaceholder}
            className="h-11 min-w-0 flex-1 rounded-xl border border-sand-300 bg-white px-3.5 text-base placeholder:text-sand-400 sm:text-sm"
          />
          <Button type="submit" variant="secondary" disabled={!normaliseTag(custom)}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </form>
      )}
      <p className="mt-3 text-sm text-sand-500">
        {selected.length ? `${selected.length} selected` : 'Leave empty if none apply to you.'}
      </p>
    </div>
  )
}
