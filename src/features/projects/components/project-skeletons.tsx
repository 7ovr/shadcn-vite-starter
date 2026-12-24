import { Skeleton } from '@/components/ui/skeleton'

// The same shapes and sizes as the real cards, so nothing moves when they arrive.
export function ProjectGridSkeleton() {
  return (
    <ul
      aria-busy="true"
      aria-label="Loading Projects"
      className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
    >
      {['a', 'b', 'c', 'd', 'e', 'f'].map((key) => (
        <li key={key} className="flex flex-col gap-4">
          <div className="aspect-3/2 overflow-hidden rounded-2xl">
            <Skeleton fill />
          </div>
          <div className="h-5 w-2/5">
            <Skeleton fill />
          </div>
          <div className="h-16">
            <Skeleton fill />
          </div>
          <div className="h-36">
            <Skeleton fill />
          </div>
          <div className="h-8">
            <Skeleton fill />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function BoardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading The Board" className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-12">
        <div className="h-10 w-72 max-w-full">
          <Skeleton fill />
        </div>
        <div className="h-16 flex-1 lg:h-10">
          <Skeleton fill />
        </div>
      </div>
      <div className="flex h-124 gap-3 overflow-hidden lg:h-136">
        {['a', 'b', 'c', 'd'].map((key) => (
          <div
            key={key}
            className="w-full shrink-0 overflow-hidden rounded-xl sm:w-80 lg:w-auto lg:flex-1"
          >
            <Skeleton fill />
          </div>
        ))}
      </div>
    </div>
  )
}
