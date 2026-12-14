import { cn } from '../../utils/cn'

export function Card({ className, children, ...props }) {
  return (
    <div className={cn('rounded-xl2 border border-sand-200 bg-white p-5 shadow-soft sm:p-6', className)} {...props}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-base font-semibold sm:text-lg">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-sand-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
