import type { QueryClient } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { HeadContent, Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

import { AppShell } from '@/components/app-shell'
import { NotFound } from '@/components/not-found'
import { RouteError } from '@/components/route-error'
import { Toaster } from '@/components/ui/toast'
import { pageMeta } from '@/lib/meta'

export type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () =>
    pageMeta({
      description:
        'Malham runs client projects for software houses: what is being built, approved and paid.',
    }),
  component: RootLayout,
  notFoundComponent: NotFound,
  errorComponent: RootError,
})

// Both devtools render nothing outside development, so production builds drop them.
function RootLayout() {
  return (
    <>
      <HeadContent />
      <AppShell>
        <Outlet />
      </AppShell>
      <Toaster />
      {/* Their floating buttons would cover the page on a phone. */}
      <div className="max-md:hidden">
        <TanStackRouterDevtools position="bottom-left" />
        <ReactQueryDevtools buttonPosition="bottom-right" />
      </div>
    </>
  )
}

function RootError() {
  return (
    <main className="mx-auto w-full max-w-md px-4">
      <RouteError />
    </main>
  )
}
