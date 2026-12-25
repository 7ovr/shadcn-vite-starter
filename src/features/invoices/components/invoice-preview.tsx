import { ClientLogo } from '@/components/client-logo'
import { WylamMark } from '@/components/icons'
import { draftTotal, lineTotal, type InvoiceDraft } from '@/features/invoices/lib/new-invoice'
import type { ClientRecord } from '@/features/people/lib/types'
import { addDays, toDay } from '@/lib/days'
import { formatFullDay, formatMoney, plural } from '@/lib/format'

// The invoice as the client will read it, filled in while the form is.
export function InvoicePreview({
  draft,
  client,
  projectName,
}: {
  draft: InvoiceDraft
  client: ClientRecord | undefined
  projectName: string | undefined
}) {
  const today = toDay()
  return (
    <article
      aria-label="Invoice Preview"
      className="rounded-xl border bg-card p-5 text-card-foreground shadow-xs sm:p-8"
    >
      <p className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
        <WylamMark className="size-7 rounded-lg" />
        Wylam
      </p>

      <div className="relative isolate mt-6 grid items-end gap-x-6 gap-y-5 overflow-hidden rounded-xl bg-primary p-5 text-primary-foreground sm:grid-cols-2">
        <Engraving />
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight">Invoice</h2>
          <p className="mt-1 text-sm font-medium">Draft</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-1 text-sm">
          <dt>Issued</dt>
          <dd className="text-right">{formatFullDay(today)}</dd>
          <dt>Due</dt>
          <dd className="text-right font-medium">
            {formatFullDay(addDays(today, draft.termDays))}
          </dd>
        </dl>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-b pb-6 text-sm leading-6 sm:gap-6">
        <div className="min-w-0">
          <dt className="mb-1 text-xs font-medium text-muted-foreground">From</dt>
          <dd>
            <p className="font-medium">Wylam</p>
            <Email address="grace@wylam.example" />
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="mb-1 text-xs font-medium text-muted-foreground">Bill To</dt>
          <dd>
            {client ? (
              <>
                <p className="flex items-center gap-1.5 font-medium">
                  <ClientLogo client={client} size="xs" />
                  <span className="truncate">{client.name}</span>
                </p>
                <Email address={client.contact.email} />
              </>
            ) : (
              <p className="text-muted-foreground">No client yet</p>
            )}
          </dd>
        </div>
      </dl>

      <p className="mt-6 font-heading text-base font-semibold">{projectName ?? 'No project yet'}</p>
      <ul className="mt-2 divide-y text-sm">
        {draft.lines.map((line) => (
          <li key={line.id} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="font-medium wrap-anywhere">{line.description || 'New line'}</p>
              <p className="text-muted-foreground">
                {lineTotal(line)
                  ? `${plural(Number(line.hours), 'hour')} at ${formatMoney(Number(line.rate))}`
                  : 'Hours and rate'}
              </p>
            </div>
            <p className="tabular-nums">{formatMoney(lineTotal(line))}</p>
          </li>
        ))}
      </ul>

      <div className="flex items-baseline justify-between gap-4 border-t pt-5">
        <p className="text-sm font-medium">Amount Due</p>
        <p
          aria-live="polite"
          className="font-heading text-3xl font-semibold tracking-tight lining-nums tabular-nums sm:text-4xl"
        >
          {formatMoney(draftTotal(draft.lines))}
        </p>
      </div>
    </article>
  )
}

function Engraving() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      className="pointer-events-none absolute top-1/2 -right-24 -z-10 size-60 -translate-y-1/2 mask-l-from-65% mask-l-to-95% opacity-15"
      fill="none"
      stroke="currentColor"
    >
      {Array.from({ length: 30 }, (_, index) => index * 5).map((angle) => (
        <ellipse
          key={angle}
          cx="100"
          cy="100"
          rx="88"
          ry="43"
          transform={`rotate(${angle} 100 100)`}
        />
      ))}
    </svg>
  )
}

// A narrow column breaks the address before the "@", not in the middle of a word.
function Email({ address }: { address: string }) {
  const at = address.lastIndexOf('@')
  return (
    <p className="wrap-anywhere text-muted-foreground">
      {address.slice(0, at)}
      <wbr />
      {address.slice(at)}
    </p>
  )
}
