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
        <UserIcon aria-hidden="true" className="size-4" />
      </AvatarFallback>
      {children}
    </Avatar>
  )
}

export { AvatarBadge as FaceBadge }
