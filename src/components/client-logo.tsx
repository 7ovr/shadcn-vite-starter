import type { Client } from '@/lib/types'
import { cn } from '@/lib/utils'

const SIZES = {
  xs: 'size-4 rounded-sm',
  sm: 'size-5 rounded-md',
  md: 'size-6 rounded-md',
  lg: 'size-8 rounded-lg',
  xl: 'size-10 rounded-lg',
}

export function ClientLogo({
  client,
  size = 'sm',
  isRinged = false,
}: {
  client: Client
  size?: keyof typeof SIZES
  isRinged?: boolean
}) {
  return (
    <img
      src={client.logo}
      alt=""
      width={40}
      height={40}
      className={cn('shrink-0', SIZES[size], isRinged && 'ring-2 ring-background')}
    />
  )
}
