import { Info, AlertTriangle, XCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '../../utils/cn'

const styles = {
  info: { box: 'bg-info-50 border-info-500/30 text-info-700', icon: Info },
  warn: { box: 'bg-warn-50 border-warn-500/30 text-warn-700', icon: AlertTriangle },
  error: { box: 'bg-danger-50 border-danger-500/30 text-danger-700', icon: XCircle },
  success: { box: 'bg-brand-50 border-brand-200 text-brand-800', icon: CheckCircle2 },
}

export default function Alert({ tone = 'info', title, children, className }) {
  const { box, icon: Icon } = styles[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-xl border p-4 text-sm', box, className)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : ''}>{children}</div>}
      </div>
    </div>
  )
}
