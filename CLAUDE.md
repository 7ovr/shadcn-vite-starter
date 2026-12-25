# CLAUDE.md

How to write code in this repository: conventions, patterns and constraints. Setup, scripts and architecture for people are in [README.md](README.md). This file is the single source of guidance for every agent; `AGENTS.md` points here.

## Constraints

- **pnpm only.** Node 24 or newer, pnpm 12 or newer. Never use npm or yarn. Run one-off CLIs with `pnpm dlx`.
- **TypeScript 7**, strict. `any` is a lint error. Use `import type` for type-only imports (enforced).
- **Oxlint and oxfmt.** Lint with Oxlint and [`@shadcn/lint`](https://github.com/shadcn-ui/lint), format with oxfmt. Do not add ESLint, Prettier or typescript-eslint.
- **Client-rendered SPA.** Vite 8 with TanStack Router. There is no server rendering.
- **Fresh releases wait a day.** pnpm refuses versions published in the last 24 hours. Pick an older version or wait. Never add `minimumReleaseAgeExclude`.
- **Check dependency security before upgrading.** Audit direct and transitive dependencies, including development tooling, with `pnpm audit`. Do not accept an upgrade with known vulnerabilities or suppress advisories to pass the check. The shadcn CLI is pinned to an exact version; use `pnpm exec shadcn` so commands respect the installed pin.
- **Renovate keeps dependencies current** (`renovate.json`). Updates are eligible every morning before 06:00 UTC. Stable minor and patch updates arrive in one grouped PR that merges itself once CI passes; majors and 0.x packages get their own PRs to review. It leaves the Node and pnpm floor in `engines` and CI alone, and caps `@types/node` at the Node major; raise both by hand.
- **Stop the dev server before creating route files in bulk.** Its route generator fills any empty file in `src/routes/` with a placeholder, and a file that is being written counts as empty for a moment.

## Code conventions

- **kebab-case filenames**, such as `page-header.tsx`. TanStack route conventions like `__root.tsx`, `_layout.tsx`, `(group)/` and `$id.tsx` are the only exception.
- **Always import through the `@/` alias**, which maps to `src/*`. No relative imports, not even inside a feature folder.
- **Colocate tests** with the file they cover: `app-shell.test.tsx` sits next to `app-shell.tsx`. Never put tests in `src/routes/`, because the router plugin treats every file there as a route. Test routes from `src/integrations/router.test.tsx` or the feature folder.
- **Formatting** is oxfmt: 2-space indent, single quotes, trailing commas, 100-character lines, no semicolons. The pre-commit hook formats staged files; `pnpm format` does the whole repo.
- **Comments only when really necessary**, one line at most, and never a ticket or issue reference. Prefer a clearer name over an explanation.
- **No em dashes anywhere**: code, comments, UI copy, docs, commits and PRs. Use a plain hyphen or rephrase. The only exception is vendored third-party content, the installed skills in `.claude/skills/` and `.agents/skills/`, which we never hand-edit.
- **English only, in Title Case for labels**, capitalising every word: headings, titles, buttons, links, navigation, field labels, table headers, badges and the `aria-label` of a control, such as "New Invoice" and "Mark As Paid". Sentences stay in sentence case: descriptions, error messages, captions, helper text and status lines like "Page 1 of 16". Write Title Case in the source, not with the CSS `capitalize` class, so the text people and screen readers get matches the screen.
- **Docs are for humans.** The README and other docs are written for people using, supporting or deploying the project: plain language, concise, easy to follow. Guidance for whoever writes code belongs in this file.
- **Commits** follow Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`). No `Co-Authored-By` lines in commits or PRs; `.claude/settings.json` turns Claude Code's attribution off. Never bypass the hooks with `--no-verify`.

## Architecture

### Routing

- Routes live in `src/routes/`, one file each, created with `createFileRoute`. The plugin regenerates `src/route-tree.gen.ts`; commit it, never edit it.
- The root route renders every page inside the app shell, `src/components/app-shell.tsx`, and mounts the `Toaster` once. Call `toast.add()` from `src/components/ui/toast.tsx` anywhere, inside or outside React.
- A new page needs its route file and an entry in `NAV_ITEMS` in `src/lib/navigation.ts`, which drives the navigation and the command menu. The navigation sits under the header, and on phones it is a bar stuck to the bottom of the screen; toasts and `scroll-padding` in `src/index.css` leave room for it, so keep them in step with its height.
- Route groups in parentheses, like `(group)/`, share a layout without adding a URL segment. Layout routes take an underscore prefix, like `_layout.tsx`, and their children live in the matching `_layout/` folder.
- Every page renders exactly one `<h1>` and sets its title and description through the route's `head` option with `pageMeta` from `src/lib/meta.ts`, which renders `Invoices - Malham` (a hyphen, never a pipe). Do not add a static description to `index.html`; the root route provides the default. Pages open with `PageHeader`, which takes the page's actions as children. The shell caps content at `max-w-6xl`.
- Every route catches its own errors: the router's `defaultErrorComponent` is `RouteError`, so a failed loader shows an error inside the shell and the navigation stays. Its retry calls `router.invalidate()`, which re-runs the loader; `reset()` alone would throw the same error again.
- **The address holds the view.** Filters, sorting, the page and the chosen view are search params with a `zod/mini` schema (`src/features/invoices/lib/search.ts`), so a link opens the same view. A broken value falls back to the default instead of an error. Typing in a search or changing a filter replaces the history entry; paging adds one.
- Validate route params before they reach a request, and turn one that fails into `notFound()`. Encode params in a URL path with `encodeURIComponent`, because the router decodes `%2F` into a real slash.

### Data fetching

Query options live in `src/features/*/api/queries.ts` and build their keys with `createQueryKeys` from `src/lib/key-factory.ts`. The loader starts the request, and how it starts decides whether navigation waits.

**Default to deferred.** Call `prefetchQuery` without awaiting it. The cache warms while the route transitions, so navigation is instant and the page renders around the data. Invoices does this for its table:

```tsx
export const Route = createFileRoute('/invoices/')({
  validateSearch: invoiceSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) => {
    void queryClient.prefetchQuery(invoiceListOptions(deps))
  },
  component: InvoiceTable,
})

// In the table: the same options, so the component reads what the loader started.
const query = useQuery(invoiceListOptions(search))
```

A component that reads the query with `useQuery` owns all three states: a skeleton while `data` is undefined, a `LoadError` with Try Again when `isError` and there is no `data`, and the rows otherwise. Always ask for `data` too: a failed refetch sets `isError` while the last good rows are still there. `placeholderData: keepPreviousData` keeps the current page on screen while the next one loads, so paging never flashes a skeleton. A component that only needs part of the result passes `select`, as Revenue does: both of its pickers read one cached response and send no request.

**Block only when the route cannot render without the data**: a detail page that must 404 on a missing record, or a permission check. Await `ensureQueryData` so the router waits, turn a 404 into `notFound()`, and let the route's `pendingComponent` cover the wait. `src/routes/projects/$projectId.tsx` does all three.

**Long lists page with a cursor.** Activity uses `infiniteQueryOptions` and `prefetchInfiniteQuery`; the button at the end asks for the next page.

**Writes.** A change the person makes by hand shows at once: `useTaskChange` in `src/features/projects/api/queries.ts` cancels the running fetch, writes the new board to the cache, sends changes to one project in order through the mutation `scope`, and on an error puts the old one back with a toast that says why. A change that needs the server's answer first, such as sending an invoice, waits for it. Both invalidate every scope that counts the same records.

Rules that follow from this:

- `prefetchQuery` is the fire-and-forget call, not `ensureQueryData`. It swallows errors internally, so an unawaited rejection cannot become an unhandled promise rejection.
- Never await a `prefetchQuery`. That blocks navigation and gives up the whole benefit.
- Pass the `signal` from the `queryFn` context to Axios, so a request for a page nobody is looking at any more is cancelled.
- The Query client retries a failed query once (`src/integrations/query-client.ts`): enough for a dropped request, without making a real outage wait through several. A 4xx is an answer, not a failure, and is never retried. Tests turn retries off.

### Features

Each feature is self-contained under `src/features/<name>/`:

- `api/api.ts`: HTTP calls through the shared Axios client, mapping raw responses into the feature's own types.
- `api/queries.ts`: `queryOptions` factories (`queryKey` plus `queryFn`) and any mutation hooks. Reuse the same options object for loaders, hooks and invalidation, and invalidate through the key factory scope.
- `components/`: the feature's components.
- `lib/`: feature types, Zod schemas and small helpers.

Shared code lives in `src/lib/` (utilities, config, the key factory, the theme context, test helpers) and hooks in `src/hooks/`. Singletons live in `src/integrations/`: the Axios client, the Query client, the router and the Vitest setup.

The theme is split so every file exports one kind of thing: `src/lib/theme.ts` holds the context, types and storage helpers, `src/components/theme-provider.tsx` the provider and `src/hooks/use-theme.ts` the hook. The inline script in `index.html` sets the theme class before the first paint and must read the same `THEME_STORAGE_KEY`. Storage access is wrapped in try/catch, because a browser that blocks storage would otherwise crash the whole app.

### The fake API

`src/fake-api/` answers every request while `VITE_API_URL` is empty, in the browser and in the tests. It is an Axios adapter, so the app code cannot tell: `handlers.ts` holds the endpoints and `data.ts` the records, dated from today. It waits like a network, honours `signal` and refuses what a real backend would, such as signing off a task with an open checklist (409). It loads as its own chunk and never does once `VITE_API_URL` is set. A reload starts it afresh. A new endpoint is one line in `ROUTES`; keep components and queries free of any mention of it.

### Design-system lint

`@shadcn/lint` checks Tailwind usage against the design system. All six rules are errors and gate CI: `no-restyle`, `no-raw-colors`, `no-arbitrary-values`, `no-unknown-classes`, `require-static-classes` and `no-inline-styles`. The codebase is at zero findings; keep it there rather than downgrading a rule.

`no-restyle` runs with no allowlist: a shadcn component accepts no `className` from outside. Not colour, not typography, not spacing, and not layout or margin either. When a page needs a different treatment there are two ways out:

- **Add a variant** to the component in `src/components/ui/` and pass it. Existing ones, which a `shadcn add` overwrite drops and you must re-apply: `Button` `success`/`warning`/`info`, plus `aria-disabled` styles; `Badge` `subtle` and `success`/`warning`/`info`, plus `size="sm"`; `Skeleton` `fill` and its `bg-foreground/10`; `EmptyTitle` `size` plus a `level` prop that renders it as a heading; `Table` `layout="fixed"`; `TableHead`/`TableCell` `hideBelow`; `DropdownMenuContent` `size`; `AvatarBadge` `size` and `tone`; `ChartContainer` `size="fill"`; `CommandList` `max-h-96`.
- **Put the layout classes on a plain wrapper element** around the component. This is right for one-off positioning, such as `<div className="w-full max-w-sm"><Card>`, and always for `Skeleton`, whose size belongs to the surrounding layout.

`src/components/ui/` is ignored by the linter, because those files define the variants the rules enforce. It is the one place where editing generated shadcn files is expected. Switching presets or re-running `shadcn add` overwrites them and silently drops the variants; `pnpm typecheck` catches it, because call sites keep passing props the regenerated component no longer accepts. Re-apply the variants to the new files rather than reverting.

Also:

- Base UI takes `render`, not `asChild`. For navigation, style a router `Link` with `buttonVariants()`; `<Button render={<Link />}>` makes the link report itself as a button.
- Use theme tokens such as `bg-muted` and `text-success`, never raw colours. Status colours are `success`, `warning`, `info` and `destructive` in `src/index.css`, each with a `-foreground` pair for text on a solid fill. `Badge` and `Button` have a variant for each, styled like `destructive`: a tinted fill with coloured text. Brand marks all live in `src/components/icons.tsx` (`MalhamMark` and `WylamMark`). They keep their official colours, so `.oxlintrc.json` exempts that one file from `no-raw-colors`.
- The theme is shadcn's neutral one with Outfit, so a shadcn preset can replace it. There is no monospace font: never use `font-mono`.
- **Tables** use `Table layout="fixed"` so columns keep their width as rows change. With TanStack Table, give each column `meta: { width, hideBelow, skeleton }` (typed in `src/components/table-columns.tsx`), and draw it with `DataTable` (`src/components/data-table.tsx`), which also renders the skeleton rows and `aria-sort`; one column has no width and takes the rest. Set `getRowId` from the record's id. `SortHeader`, `SearchField` and `FacetFilter` live in `src/components/table-tools.tsx`. Invoices sorts, filters and pages on the server; the People tables are short and sort in the browser.
- **State views use the shadcn `Empty` component**: not found, errors, empty lists and any other "nothing to show" state. Both go through `src/components/state-view.tsx`: `PageState` for a whole page, which renders the page's `<h1>`, and `SectionState` for a state inside a section, such as a failed table or a search with no results. Every state view offers one way out as a primary `Button` (or a router `Link` styled with `buttonVariants()`), such as Try Again, Back To Projects or Clear Filters.
- **Loading states copy the layout they wait for**, so nothing moves when the data arrives: build them from `Placeholder`, `TextPlaceholder` and `MediaPlaceholder` (`src/components/placeholder.tsx`), and keep on screen whatever is already known, such as titles, filters and column heads.
- **One type scale.** Page title `text-3xl` semibold, card title `text-xl` semibold, group title `text-base`, body, labels, fields and buttons `text-sm`, and `text-xs` only for table heads, badges, timestamps and the second line of a row. Headings use `font-heading`. Add no size in between; `size="sm"` buttons are for dense cards only.
- **Things line up.** Labels, figures and icons in a column share an edge: a `SortHeader` with `align="end"` puts its icon before the label, and an icon button at the end of a row or a form takes a negative margin so the icon, not its padding, meets the edge. Controls side by side have the same height. `tabular-nums` is for columns of figures and large totals, not for dates or sentences.
- **Touch targets are 44px.** `src/index.css` gives buttons, button links and navigation links an invisible 44px tap on touch screens, and menu rows a 44px height, so controls keep their size and nothing moves. A control that needs its `::after` for something else, such as a link stretched over a card, is left alone. Hide keyboard hints on touch with `pointer-coarse:hidden`.
- **Every page is as wide as the shell** (`max-w-6xl` in `app-shell.tsx`). Never narrow a page; split it into columns when the lines get long, as Activity does.
- Icon-only buttons need an `aria-label`. Sortable table headers set `aria-sort`.
- Render the TanStack devtools without an environment check: both render nothing outside development. The root route hides them on phones, because their buttons would cover the page.
- Keep the first download small. Anything heavy that is not needed on every page loads on first use with `React.lazy`, as `CommandMenu` (cmdk) does in `app-shell.tsx` and Recharts does on Revenue. Pair `useLazyDialog` with `LazyMount`: the dialog stays mounted after first use so closing can animate, and a chunk that fails to load drops the dialog instead of the whole shell. Offer a reload when a chunk fails, never a retry: Chrome remembers a failed module, so importing it again fails without a request. Keep it a button, because a reload drops an unsaved form. Schemas in route config, such as `validateSearch`, use `zod/mini`, because route config ships with every page.
- Add shadcn components with `pnpm exec shadcn add <name>`.

### 7Ovr blocks

Install with `pnpm exec shadcn add @7ovr/<name>`; they land in `src/components/blocks/`. Once a block is adapted into the app, move it up into `src/components/` (as `app-shell.tsx` was) so the full design-system lint applies.

- **Never let an install overwrite `src/components/ui/`.** Blocks list `button`, `badge` and similar as dependencies, so the CLI asks to overwrite them. Answer no, and never pass `--overwrite`: our copies carry variants such as `Badge` `subtle`, and overwriting drops them.
- Run `pnpm format` after adding a block. The registry ships double quotes; the pre-commit hook fixes that too, but CI checks formatting.
- Point placeholder calls to action at real pages, as `<a>` or a router `Link` styled with `buttonVariants()`. Pro blocks come from `@7ovr-pro` and need `REGISTRY_TOKEN` in `.env`. Blocks ship their own styling, so `.oxlintrc.json` turns off five of the six design-system rules for them; `no-unknown-classes` still applies.

### Drag and drop

The project board uses dnd-kit. Every move is also possible without dragging, by keyboard and from the task's dialog, and all of them go through `board.move`. Keep it that way when you add another.

### Tests

- **Tests come first.** Before writing the code for a feature or a fix, write the test that describes the behaviour and watch it fail. Then write the code that makes it pass. A bug fix starts with a test that reproduces the bug.
- **Do not test shadcn/ui or Base UI primitives.** `src/components/ui/` is vendored and tested upstream: do not check that a `Button` clicks, a `Select` opens or a `Dialog` traps focus. Test the behaviour we build on top of them, such as what a page shows, where a link goes and what a filter does.
- Vitest with Testing Library. Query by role and label, the way people use the page. Render a real route with `renderRoute(path)` from `@/lib/test-utils`.
- Tests never touch the network. The fake API answers them without its delay, and `src/integrations/test-setup.ts` resets its data before every test; a test that needs a failure overrides it with a one-off `vi.spyOn(http, 'get')`. Spies are restored after every test.
- `src/integrations/test-setup.ts` stubs the browser APIs jsdom lacks (`scrollTo`, `matchMedia`, `ResizeObserver`, `scrollIntoView`). Add to it when a new component needs another one.

## Skills

Skills for agents working here live in two identical folders: `.claude/skills/` for Claude Code and `.agents/skills/` for every other agent. They are `vercel-react-best-practices`, `vercel-composition-patterns`, `shadcn` and `improve`, pinned in `skills-lock.json`.

Seven more come with the TanStack packages: `react-router`, `router-query`, `router-plugin`, `migrate-from-react-router`, `getting-started`, `table-state` and `migrate-v8-to-v9`. `pnpm install` links them into both folders from `node_modules`, so they always match the installed version. They are approved under `permissions` in `pnpm-workspace.yaml` and never committed.

- **This file wins over any skill.** The TanStack skills also cover server rendering, `npm` commands and an `intent` command line tool. This app is client-side only, uses pnpm and does not install `intent`.
- Add or update a vendored skill for both folders at once, as real files: `pnpm dlx skills add <repo> --skill <name> --agent claude-code universal --copy`. Never hand-edit vendored skills.

## Before you finish

Run `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test` and `pnpm build`. `pnpm lint` fails on any warning, so the codebase stays at zero findings. CI runs the same checks on every push and pull request.
