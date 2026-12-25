import { useQuery } from '@tanstack/react-query'
import { Link, useParams, useRouterState } from '@tanstack/react-router'
import {
  CheckIcon,
  ChevronsUpDownIcon,
  LayoutGridIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SunIcon,
} from 'lucide-react'
import * as React from 'react'

import { ClientLogo } from '@/components/client-logo'
import { Face } from '@/components/face'
import { MalhamMark } from '@/components/icons'
import { LazyMount } from '@/components/lazy-mount'
import { Placeholder, TextPlaceholder } from '@/components/placeholder'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Kbd } from '@/components/ui/kbd'
import { toast } from '@/components/ui/toast'
import { meOptions } from '@/features/people/api/queries'
import { projectListOptions } from '@/features/projects/api/queries'
import { useLazyDialog } from '@/hooks/use-lazy-dialog'
import { useTheme } from '@/hooks/use-theme'
import { NAV_ITEMS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

// cmdk and its dialog load on first use, not with every page; hovering the search field preloads them.
const loadCommandMenu = () => import('@/components/command-menu')
const CommandMenu = React.lazy(() =>
  loadCommandMenu().then((module) => ({ default: module.CommandMenu })),
)
// A failed preload is harmless: opening the menu reports it.
const preloadCommandMenu = () => void loadCommandMenu().catch(() => {})

const IS_MAC = /Mac|iPhone|iPad/.test(navigator.userAgent)

export function AppShell({ children }: { children: React.ReactNode }) {
  const command = useLazyDialog()
  const setCommandOpen = command.setOpen
  const onCommandError = () => {
    command.reset()
    toast.add({
      type: 'error',
      title: 'Search Could Not Load',
      description: 'Check your connection and reload the page.',
      // Chrome remembers a failed module, so only a reload downloads it again.
      actionProps: { children: 'Reload', onClick: () => window.location.reload() },
    })
  }

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // A held key repeats keydown, which would flip the menu open and shut.
      if (event.repeat) return
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setCommandOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [setCommandOpen])

  return (
    <div className="flex min-h-svh flex-col text-pretty">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip To Content
      </a>
      <header className="max-sm:border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-8">
          <Link
            to="/"
            aria-label="Malham"
            className="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <MalhamMark className="size-8 shrink-0 rounded-lg" />
            <span className="font-heading text-base font-semibold max-md:hidden">Malham</span>
          </Link>
          <span aria-hidden="true" className="ml-1 text-border max-md:hidden">
            /
          </span>
          <div className="flex min-w-0 md:-ml-1.5">
            <ProjectSwitcher />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <SearchButton onOpen={() => command.setOpen(true)} />
            <UserMenu />
          </div>
        </div>
      </header>
      <MainNav />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 outline-none sm:px-8 sm:py-8"
      >
        {children}
      </main>
      <LazyMount used={command.used} onError={onCommandError}>
        <CommandMenu open={command.open} onOpenChange={command.setOpen} />
      </LazyMount>
    </div>
  )
}

// Under the header on wide screens, and at the bottom of the screen within reach of a thumb on phones.
function MainNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  // A project's board belongs to Projects, though it does not start with "/".
  const section = pathname.startsWith('/projects') ? '/' : `/${pathname.split('/')[1]}`

  return (
    <nav
      aria-label="Main"
      className="max-sm:sticky max-sm:bottom-0 max-sm:z-40 max-sm:order-last max-sm:border-t max-sm:bg-background max-sm:pb-safe sm:border-b"
    >
      <ul className="mx-auto flex max-w-6xl gap-1 px-2 py-1.5 sm:px-5 sm:pt-0 sm:pb-3">
        {NAV_ITEMS.map((item) => (
          <li key={item.to} className="max-sm:flex-1">
            <Link
              to={item.to}
              aria-current={item.to === section ? 'page' : undefined}
              className={cn(
                'flex items-center justify-center rounded-lg font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                'min-h-12 flex-col gap-1 text-xs sm:min-h-8 sm:flex-row sm:gap-2 sm:px-3 sm:text-sm',
                item.to === section
                  ? 'bg-secondary text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <item.icon aria-hidden="true" className="size-4 shrink-0" />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

// Jumps between boards. Each project preloads on hover, like every other link.
function ProjectSwitcher() {
  const { projectId } = useParams({ strict: false })
  const { data: projects, isPending } = useQuery(projectListOptions())
  const current = projects?.find((project) => project.id === projectId)
  // On a board, naming it has to wait for the list.
  const isWaiting = isPending && projectId !== undefined

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost">
            {isWaiting ? (
              <Placeholder className="size-5" />
            ) : current ? (
              <ClientLogo client={current.client} />
            ) : (
              <LayoutGridIcon aria-hidden="true" />
            )}
            <span className="max-w-48 truncate max-sm:max-w-24">
              {isWaiting ? (
                <TextPlaceholder className="w-20" />
              ) : (
                (current?.client.name ?? 'All Projects')
              )}
            </span>
            <span className="text-muted-foreground">
              <ChevronsUpDownIcon aria-hidden="true" />
            </span>
          </Button>
        }
      />
      <DropdownMenuContent align="start" size="lg">
        <DropdownMenuItem render={<Link to="/" />}>
          <span className="flex min-h-7 flex-1 items-center gap-3">
            <span className="grid size-8 place-items-center">
              <LayoutGridIcon aria-hidden="true" />
            </span>
            All Projects
            {current ? null : <CheckIcon aria-hidden="true" className="ml-auto" />}
          </span>
        </DropdownMenuItem>
        {projects?.length ? <DropdownMenuSeparator /> : null}
        {projects?.map((project) => (
          <DropdownMenuItem
            key={project.id}
            render={<Link to="/projects/$projectId" params={{ projectId: project.id }} />}
          >
            <span className="flex min-w-0 flex-1 items-center gap-3 py-1">
              <ClientLogo client={project.client} size="lg" />
              <span className="grid min-w-0">
                <span className="truncate font-medium">{project.client.name}</span>
                <span className="truncate text-muted-foreground">{project.name}</span>
              </span>
              {project === current ? <CheckIcon aria-hidden="true" className="ml-auto" /> : null}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SearchButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      aria-label="Search"
      aria-keyshortcuts={IS_MAC ? 'Meta+K' : 'Control+K'}
      onClick={onOpen}
      onPointerEnter={preloadCommandMenu}
      onFocus={preloadCommandMenu}
      className="flex size-8 items-center justify-center gap-2 rounded-lg bg-secondary text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 md:w-56 md:justify-start md:px-2.5"
    >
      <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-foreground" />
      <span className="max-md:hidden">Search...</span>
      <span className="-mr-1 ml-auto flex max-md:hidden pointer-coarse:hidden">
        <Kbd>{IS_MAC ? '⌘K' : 'Ctrl K'}</Kbd>
      </span>
    </button>
  )
}

function UserMenu() {
  const { data: me } = useQuery(meOptions())
  const { resolvedTheme, toggleTheme } = useTheme()
  const ThemeIcon = resolvedTheme === 'dark' ? SunIcon : MoonIcon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Account"
            className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        }
      >
        {me ? <Face person={me} /> : <Placeholder className="size-8 rounded-full" />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" size="sm">
        {me ? (
          <>
            <div className="p-1.5 text-sm">
              <p className="font-medium">{me.name}</p>
              <p className="text-muted-foreground">{me.role}, Wylam</p>
            </div>
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuItem render={<Link to="/invoices/new" />}>
          <PlusIcon aria-hidden="true" />
          New Invoice
        </DropdownMenuItem>
        <DropdownMenuItem closeOnClick={false} onClick={toggleTheme}>
          <ThemeIcon aria-hidden="true" />
          {resolvedTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          <span className="ml-auto pointer-coarse:hidden">
            <Kbd>D</Kbd>
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
