import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { MoonIcon, PlusIcon, SunIcon } from 'lucide-react'

import { ClientLogo } from '@/components/client-logo'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { projectListOptions } from '@/features/projects/api/queries'
import { useTheme } from '@/hooks/use-theme'
import { NAV_ITEMS } from '@/lib/navigation'

export function CommandMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const { resolvedTheme, toggleTheme } = useTheme()
  const { data: projects } = useQuery(projectListOptions())
  const ThemeIcon = resolvedTheme === 'dark' ? SunIcon : MoonIcon

  const run = (action: () => void) => {
    onOpenChange(false)
    action()
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search Malham"
      description="Find a page, a project or an action"
    >
      <Command>
        <CommandInput aria-label="Search Malham" placeholder="Search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Pages">
            {NAV_ITEMS.map((item) => (
              <CommandItem key={item.to} onSelect={() => run(() => void navigate({ to: item.to }))}>
                <span className="grid size-5 place-items-center">
                  <item.icon aria-hidden="true" />
                </span>
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
          {projects?.length ? (
            <CommandGroup heading="Projects">
              {projects.map((project) => (
                <CommandItem
                  key={project.id}
                  value={`${project.client.name} ${project.name}`}
                  onSelect={() =>
                    run(
                      () =>
                        void navigate({
                          to: '/projects/$projectId',
                          params: { projectId: project.id },
                        }),
                    )
                  }
                >
                  <ClientLogo client={project.client} />
                  {project.client.name}
                  <span className="text-muted-foreground">{project.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}
          <CommandGroup heading="Actions">
            <CommandItem onSelect={() => run(() => void navigate({ to: '/invoices/new' }))}>
              <PlusIcon aria-hidden="true" />
              New Invoice
            </CommandItem>
            <CommandItem onSelect={() => run(toggleTheme)}>
              <ThemeIcon aria-hidden="true" />
              Toggle Theme
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
