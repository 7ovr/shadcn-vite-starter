import { useInfiniteQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ArrowRightIcon,
  BanknoteIcon,
  CheckIcon,
  CircleCheckIcon,
  ClockIcon,
  FileTextIcon,
  ImageIcon,
  MessageSquareIcon,
  PlusIcon,
} from 'lucide-react'

import { ClientLogo } from '@/components/client-logo'
import { Face, FaceBadge } from '@/components/face'
import { LoadError } from '@/components/load-error'
import { PageHeader } from '@/components/page-header'
import { Placeholder, TextPlaceholder } from '@/components/placeholder'
import { Strong } from '@/components/strong'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { activityOptions } from '@/features/activity/api/queries'
import { dayLabel, groupByDay } from '@/features/activity/lib/days'
import type { ActivityEvent } from '@/features/activity/lib/types'
import { LANES, type LaneId } from '@/features/projects/lib/types'
import { timeAgo } from '@/lib/days'
import { formatDay, formatFullDay, formatMoney, plural } from '@/lib/format'

export function ActivityFeed() {
  const query = useInfiniteQuery(activityOptions())
  const events = query.data?.pages.flatMap((page) => page.events)

  return (
    <>
      <PageHeader title="Activity" />
      {events ? (
        <>
          {groupByDay(events).map((group) => (
            <DayGroup key={group.day} {...group} />
          ))}
          <div className="mt-4 grid border-t pt-5 lg:mt-6 lg:grid-cols-4 lg:gap-x-8">
            <div className="flex items-center gap-4 lg:col-span-3 lg:col-start-2">
              {query.hasNextPage ? (
                <Button
                  variant="secondary"
                  disabled={query.isFetchingNextPage}
                  onClick={() => void query.fetchNextPage()}
                >
                  {query.isFetchingNextPage
                    ? 'Loading…'
                    : query.isFetchNextPageError
                      ? 'Try Again'
                      : 'Show Earlier'}
                </Button>
              ) : null}
              <p role="status" className="text-sm text-muted-foreground">
                {query.isFetchNextPageError
                  ? 'The earlier events could not load.'
                  : query.hasNextPage
                    ? `${plural(events.length, 'event')} shown`
                    : 'That is everything so far.'}
              </p>
            </div>
          </div>
        </>
      ) : query.isError ? (
        <LoadError what="The activity" query={query} />
      ) : (
        <FeedSkeleton />
      )}
    </>
  )
}

// Wide screens keep the days in a column of their own, narrow ones put each above its events.
const DAY_GRID = 'pt-6 lg:mt-6 lg:grid lg:grid-cols-4 lg:gap-x-8 lg:border-t'

function FeedSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading Activity" className={DAY_GRID}>
      <div className="pb-4 lg:pt-1.5">
        <TextPlaceholder className="w-24" />
      </div>
      <div className="lg:col-span-3">
        {['a', 'b', 'c', 'd', 'e'].map((key) => (
          <div key={key} className="group/event relative flex gap-3 pb-7">
            <EventLine />
            <Placeholder className="size-8 rounded-full" />
            <div className="min-w-0 flex-1 pt-1.5">
              <div className="flex justify-between gap-3">
                <TextPlaceholder className="w-64" />
                <TextPlaceholder className="w-14 max-sm:hidden" />
              </div>
              <TextPlaceholder className="mt-2.5 w-40" />
              <TextPlaceholder size="xs" className="mt-3 w-32" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DayGroup({ day, events }: { day: string; events: ActivityEvent[] }) {
  return (
    <section aria-label={`${dayLabel(day)}, ${formatDay(day)}`} className={DAY_GRID}>
      <div className="flex items-baseline gap-2 pb-4 lg:sticky lg:top-0 lg:self-start lg:pt-1.5">
        <h2 className="font-heading text-sm font-semibold">{dayLabel(day)}</h2>
        <span className="text-xs text-muted-foreground">{formatDay(day)}</span>
        <span aria-hidden="true" className="h-px flex-1 self-center bg-border lg:hidden" />
      </div>
      <ol className="lg:col-span-3">
        {events.map((event) => (
          <EventItem key={event.id} event={event} />
        ))}
      </ol>
    </section>
  )
}

// Ties an event to the one below it.
function EventLine() {
  return (
    <span
      aria-hidden="true"
      className="absolute top-10 bottom-2 left-4 w-px bg-border group-last/event:hidden"
    />
  )
}

const BADGES = {
  approved: { icon: CheckIcon, tone: 'success' },
  commented: { icon: MessageSquareIcon, tone: 'default' },
  moved: { icon: ArrowRightIcon, tone: 'default' },
  uploaded: { icon: ImageIcon, tone: 'default' },
  paid: { icon: BanknoteIcon, tone: 'success' },
  invoiced: { icon: FileTextIcon, tone: 'default' },
  change: { icon: PlusIcon, tone: 'success' },
} as const satisfies Record<ActivityEvent['type'], object>

function EventItem({ event }: { event: ActivityEvent }) {
  const { icon: Icon, tone } = BADGES[event.type]
  return (
    <li className="group/event relative flex gap-3 pb-7 last:pb-2">
      <EventLine />
      <Face person={event.actor}>
        <FaceBadge size="icon" tone={tone}>
          <Icon aria-hidden="true" />
        </FaceBadge>
      </Face>
      <div className="min-w-0 flex-1 pt-1.5">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:gap-3">
          <p className="min-w-0 flex-1 text-sm wrap-break-word text-muted-foreground">
            <Strong>{event.actor.name}</Strong> <Sentence event={event} />
          </p>
          <time
            dateTime={event.at}
            className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums"
          >
            {timeAgo(event.at)}
          </time>
        </div>
        <Detail event={event} />
        <Link
          to="/projects/$projectId"
          params={{ projectId: event.project.id }}
          className="mt-2 inline-flex min-h-6 items-center gap-1.5 rounded-sm text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ClientLogo client={event.client} size="xs" />
          {event.client.name}, {event.project.name}
        </Link>
      </div>
    </li>
  )
}

function Sentence({ event }: { event: ActivityEvent }) {
  switch (event.type) {
    case 'approved':
      return (
        <>
          signed off <Strong>{event.task}</Strong>
        </>
      )
    case 'commented':
      return (
        <>
          commented on <Strong>{event.task}</Strong>
        </>
      )
    case 'moved':
      return (
        <>
          moved <Strong>{event.task}</Strong>
        </>
      )
    case 'uploaded':
      return (
        <>
          added <Strong>{plural(event.photos.length, 'photo')}</Strong> to{' '}
          <Strong>{event.folder}</Strong>
        </>
      )
    case 'paid':
      return (
        <>
          paid <Strong>Invoice {event.invoice}</Strong>
        </>
      )
    case 'invoiced':
      return (
        <>
          sent <Strong>Invoice {event.invoice}</Strong>
        </>
      )
    case 'change':
      return (
        <>
          {event.isApproved ? 'approved the extra work' : 'asked for'}{' '}
          <Strong>{event.title}</Strong>
        </>
      )
  }
}

function Detail({ event }: { event: ActivityEvent }) {
  switch (event.type) {
    case 'approved':
      return event.note ? <Quote>{event.note}</Quote> : null
    case 'commented':
      return <Quote>{event.note}</Quote>
    case 'moved':
      return (
        <p className="mt-2.5 flex items-center gap-2">
          <LaneBadge lane={event.from} />
          <ArrowRightIcon aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span className="sr-only">to</span>
          <LaneBadge lane={event.to} />
        </p>
      )
    case 'uploaded':
      return (
        <ul className="mt-2.5 grid max-w-md grid-cols-3 gap-2">
          {event.photos.map((photo) => (
            <li key={photo.src}>
              <img
                src={photo.src}
                alt={photo.alt}
                width={400}
                height={300}
                className="aspect-4/3 w-full rounded-md bg-muted object-cover"
              />
            </li>
          ))}
        </ul>
      )
    case 'paid':
      return (
        <Facts>
          <Badge variant="success">
            <CircleCheckIcon aria-hidden="true" />
            Paid
          </Badge>
          <Strong>{formatMoney(event.amount)}</Strong>
        </Facts>
      )
    case 'invoiced':
      return (
        <Facts>
          <Strong>{formatMoney(event.amount)}</Strong>
          <span>Due {formatFullDay(event.dueOn)}</span>
        </Facts>
      )
    case 'change':
      return (
        <Facts>
          <Badge variant={event.isApproved ? 'success' : 'info'}>
            {event.isApproved ? (
              <CircleCheckIcon aria-hidden="true" />
            ) : (
              <ClockIcon aria-hidden="true" />
            )}
            {event.isApproved ? 'Approved' : 'Waiting'}
          </Badge>
          <span>{plural(event.hours, 'hour')}</span>
          <Strong>{formatMoney(event.price)}</Strong>
        </Facts>
      )
  }
}

const LANE_BADGES = {
  todo: 'outline',
  progress: 'secondary',
  review: 'info',
  done: 'success',
} as const satisfies Record<LaneId, string>

function LaneBadge({ lane }: { lane: LaneId }) {
  return <Badge variant={LANE_BADGES[lane]}>{LANES.find((item) => item.id === lane)?.title}</Badge>
}

function Facts({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground tabular-nums">
      {children}
    </p>
  )
}

function Quote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote className="mt-2.5 rounded-lg bg-secondary px-3.5 py-2.5 text-sm leading-6 text-secondary-foreground">
      {children}
    </blockquote>
  )
}
