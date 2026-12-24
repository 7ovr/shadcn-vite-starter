import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

// A skeleton with a size of its own. Build loading states from these in the layout of the real thing.
export function Placeholder({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={cn('shrink-0 overflow-hidden rounded-md', className)}>
      <Skeleton fill />
    </div>
  )
}

const LINES = {
  xs: { box: 'h-4', bar: 'h-2.5' },
  sm: { box: 'h-5', bar: 'h-3' },
  xl: { box: 'h-7', bar: 'h-5' },
}

// As tall as a line of text of that size, so nothing moves when the words arrive.
export function TextPlaceholder({
  size = 'sm',
  className,
}: {
  size?: keyof typeof LINES
  className: string
}) {
  return (
    <div className={cn('flex max-w-full items-center', LINES[size].box, className)}>
      <Placeholder className={cn('w-full', LINES[size].bar)} />
    </div>
  )
}

// A logo or a photo with one or two lines next to it, as most table rows begin.
export function MediaPlaceholder({ shape, lines = 2 }: { shape: 'logo' | 'photo'; lines?: 1 | 2 }) {
  return (
    <div className="flex items-center gap-3 max-sm:gap-2">
      <Placeholder className={cn('size-8', shape === 'photo' ? 'rounded-full' : 'rounded-lg')} />
      <div className="min-w-0 flex-1">
        <TextPlaceholder className="w-24" />
        {lines === 2 ? <TextPlaceholder size="xs" className="w-16" /> : null}
      </div>
    </div>
  )
}
