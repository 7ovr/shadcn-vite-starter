import { UserIcon } from 'lucide-react'

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Person } from '@/lib/types'

// A person's photo. Pass `named` when nothing next to it says who it is.
export function Face({
  person,
  named = false,
  size,
  children,
}: {
  person: Person
  named?: boolean
  size?: React.ComponentProps<typeof Avatar>['size']
  children?: React.ReactNode
}) {
  return (
    <Avatar size={size} title={named ? person.name : undefined}>
      <AvatarImage src={person.photo} alt={named ? person.name : ''} />
      <AvatarFallback>
        {/* Late enough that a photo on its way never flashes the icon first. */}
        <UserIcon
          aria-hidden="true"
          className="size-4 animate-in delay-700 fill-mode-both fade-in"
        />
      </AvatarFallback>
      {children}
    </Avatar>
  )
}

export { AvatarBadge as FaceBadge }
