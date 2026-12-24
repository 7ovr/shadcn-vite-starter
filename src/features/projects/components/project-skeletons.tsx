import { Placeholder, TextPlaceholder } from '@/components/placeholder'
import { LANES } from '@/features/projects/lib/types'

// The same rows and sizes as the real cards, so nothing moves when they arrive.
export function ProjectGridSkeleton() {
  return (
    <ul
      aria-busy="true"
      aria-label="Loading Projects"
      className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
    >
      {['a', 'b', 'c', 'd', 'e', 'f'].map((key) => (
        <li key={key}>
          <Placeholder className="aspect-3/2 rounded-2xl" />
          <div className="flex items-center gap-2 pt-4">
            <Placeholder className="size-5" />
            <TextPlaceholder className="w-24" />
            <TextPlaceholder className="ml-auto w-14" />
          </div>
          <TextPlaceholder size="xl" className="mt-2 w-36" />
          <div className="mt-1">
            <TextPlaceholder className="h-6 w-4/5" />
            <TextPlaceholder className="h-6 w-3/5 max-sm:hidden" />
          </div>
          <div className="mt-4 divide-y border-y">
            {['w-36', 'w-44', 'w-32'].map((width) => (
              <div key={width} className="flex h-12 items-center gap-3">
                <Placeholder className="size-4 rounded-full" />
                <TextPlaceholder className={width} />
                <TextPlaceholder className="ml-auto w-10" />
                <Placeholder className="size-6 rounded-full" />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 pt-4">
            <Placeholder className="h-6 w-18 rounded-full" />
            <TextPlaceholder className="w-10" />
            <Placeholder className="ml-auto h-8 w-27 rounded-lg" />
          </div>
        </li>
      ))}
    </ul>
  )
}

// How many cards each lane starts with.
const LANE_CARDS = [
  ['a', 'b', 'c'],
  ['a', 'b'],
  ['a', 'b'],
  ['a', 'b', 'c'],
]

// Ships with every page, so it draws the board without importing it.
export function BoardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading The Board" className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
        <div className="flex items-center gap-3">
          <Placeholder className="size-10 rounded-lg" />
          <TextPlaceholder size="xl" className="h-10 w-44" />
        </div>
        <div className="grid flex-1 grid-cols-4 lg:flex">
          {['a', 'b', 'c', 'd'].map((key) => (
            <div
              key={key}
              className="flex flex-col gap-2 lg:flex-1 lg:flex-row lg:items-center lg:gap-2.5 lg:last:flex-none"
            >
              <Placeholder className="size-8 rounded-full" />
              <div>
                <TextPlaceholder size="xs" className="h-4.5 w-12" />
                <TextPlaceholder size="xs" className="h-4.5 w-8" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex h-124 gap-3 overflow-hidden lg:h-136">
        {LANES.map((lane, index) => (
          <div
            key={lane.id}
            className="w-full shrink-0 rounded-xl bg-muted sm:w-80 lg:w-auto lg:min-w-0 lg:flex-1 dark:bg-card"
          >
            <p className="flex h-12 items-center px-5.5 font-heading text-sm font-semibold">
              {lane.title}
            </p>
            <div className="flex flex-col gap-2 px-2.5 pt-0.5">
              {LANE_CARDS[index]?.map((key) => (
                <div key={key} className="rounded-lg bg-background p-3">
                  <div className="flex justify-between">
                    <TextPlaceholder className="w-16" />
                    <TextPlaceholder className="w-10" />
                  </div>
                  <TextPlaceholder className="mt-1.5 h-5.5 w-4/5" />
                  <div className="mt-3 flex items-center justify-between">
                    <TextPlaceholder className="w-14" />
                    <Placeholder className="size-6 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
