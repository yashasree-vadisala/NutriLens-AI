import { forwardRef } from 'react'
import { cn } from '../../utils/cn'
import Spinner from './Spinner'

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors ' +
  'disabled:cursor-not-allowed disabled:opacity-50'

const variants = {
  primary: 'bg-brand-800 text-white hover:bg-brand-900 shadow-soft',
  secondary: 'bg-white text-sand-800 border border-sand-300 hover:bg-sand-100',
  soft: 'bg-brand-50 text-brand-800 hover:bg-brand-100',
  ghost: 'text-sand-700 hover:bg-sand-100',
  danger: 'bg-danger-500 text-white hover:bg-danger-700',
}

// Heights are 40px+ so they are easy to tap on touchscreens.
const sizes = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
}

// `as` lets you render a router <Link> or <a> with button styling: <Button as={Link} to="/app">
const Button = forwardRef(function Button(
  { as: Comp = 'button', variant = 'primary', size = 'md', loading = false, className, children, ...props },
  ref,
) {
  const extra = Comp === 'button' ? { type: props.type || 'button', disabled: loading || props.disabled } : {}
  return (
    <Comp ref={ref} className={cn(base, variants[variant], sizes[size], className)} {...props} {...extra}>
      {loading && <Spinner />}
      {children}
    </Comp>
  )
})

export default Button
