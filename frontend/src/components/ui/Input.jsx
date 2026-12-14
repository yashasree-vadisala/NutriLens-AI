import { forwardRef, useId } from 'react'
import { cn } from '../../utils/cn'

// Labelled text input with optional hint, error message and a right-side element.
// font-size is 16px on mobile so iOS Safari does not zoom in when focusing.
const Input = forwardRef(function Input({ label, hint, error, endAdornment, className, id, ...props }, ref) {
  const autoId = useId()
  const inputId = id || autoId
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-sand-800">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(
            'h-11 w-full rounded-xl border bg-white px-3.5 text-base text-sand-900 placeholder:text-sand-400 sm:text-sm',
            endAdornment && 'pr-11',
            error ? 'border-danger-500' : 'border-sand-300 hover:border-sand-400',
          )}
          {...props}
        />
        {endAdornment && <div className="absolute inset-y-0 right-1 flex items-center">{endAdornment}</div>}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-sm text-danger-700">{error}</p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-sm text-sand-500">{hint}</p>
      ) : null}
    </div>
  )
})

export default Input
