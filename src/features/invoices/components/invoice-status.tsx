import { CircleAlertIcon, CircleCheckIcon, ClockIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { InvoiceStatus } from '@/features/invoices/lib/types'

const LOOKS = {
  Paid: { icon: CircleCheckIcon, variant: 'success', color: 'text-success' },
  Pending: { icon: ClockIcon, variant: 'info', color: 'text-info' },
  Overdue: { icon: CircleAlertIcon, variant: 'destructive', color: 'text-destructive' },
} as const

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const { icon: Icon, variant } = LOOKS[status]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {status}
    </Badge>
  )
}

// The status without its column, for phones.
export function InvoiceStatusIcon({ status }: { status: InvoiceStatus }) {
  const { icon: Icon, color } = LOOKS[status]
  return <Icon role="img" aria-label={status} className={`size-3.5 shrink-0 ${color}`} />
}
