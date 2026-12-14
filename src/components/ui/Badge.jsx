import { cn } from '../../utils/cn'

const tones = {
  green: 'bg-brand-50 text-brand-800 border-brand-200',
  neutral: 'bg-sand-100 text-sand-700 border-sand-200',
  warn: 'bg-warn-50 text-warn-700 border-warn-500/30',
  danger: 'bg-danger-50 text-danger-700 border-danger-500/30',
  info: 'bg-info-50 text-info-700 border-info-500/30',
}

export default function Badge({ tone = 'neutral', className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium', tones[tone], className)}>
      {children}
    </span>
  )
}
