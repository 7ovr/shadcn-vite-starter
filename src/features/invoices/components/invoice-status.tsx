import { CircleAlertIcon, CircleCheckIcon, ClockIcon } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { InvoiceStatus } from '@/features/invoices/lib/types'

const LOOKS = {
  Paid: { icon: CircleCheckIcon, variant: 'success' },
  Pending: { icon: ClockIcon, variant: 'info' },
  Overdue: { icon: CircleAlertIcon, variant: 'destructive' },
} as const

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const { icon: Icon, variant } = LOOKS[status]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" />
      {/* Phones show the icon alone; the word stays for screen readers. */}
      <span className="max-sm:sr-only">{status}</span>
    </Badge>
  )
}
