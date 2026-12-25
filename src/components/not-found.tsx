import { Link } from '@tanstack/react-router'
import { SearchXIcon } from 'lucide-react'

import { PageState } from '@/components/state-view'
import { buttonVariants } from '@/components/ui/button'

export function NotFound() {
  return (
    <PageState
      icon={SearchXIcon}
      title="Page Not Found"
      description="The page you are looking for does not exist or has moved."
      action={
        <Link to="/" className={buttonVariants()}>
          Back To Projects
        </Link>
      }
    />
  )
}
