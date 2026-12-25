<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg" />
  <img src=".github/assets/logo-light.svg" alt="7Ovr" width="56" height="56" />
</picture>

<h1>7Ovr App Starter</h1>

<p><strong>A Vite and React app starter with the whole TanStack stack already wired.</strong><br />
A finished app for Malham, a made-up product that runs client projects for software houses. Clone it, point it at your API, and keep the patterns: prefetching, optimistic updates, address-driven tables and forms.</p>

<p>
  <a href="https://github.com/7ovr/shadcn-vite-starter/actions/workflows/ci.yml"><img src="https://github.com/7ovr/shadcn-vite-starter/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D24-339933?logo=nodedotjs&logoColor=white" alt="Node 24 or newer" />
  <img src="https://img.shields.io/badge/pnpm-%3E%3D12-F69220?logo=pnpm&logoColor=white" alt="pnpm 12 or newer" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" />
</p>

<p>
  <a href="https://vite.7ovr.com"><strong>Live Demo</strong></a> ·
  <a href="#quick-start"><strong>Quick Start</strong></a> ·
  <a href="#whats-inside"><strong>What's Inside</strong></a> ·
  <a href="#working-with-coding-agents"><strong>Coding Agents</strong></a> ·
  <a href="#add-blocks-from-7ovr"><strong>Add Blocks</strong></a>
</p>

</div>

<br />

<img src=".github/assets/home-dark.png" alt="The Projects page of Malham, the made-up product: a top bar with search, and a card for each client project with its photo, its next tasks and its team" />

## Why this starter

Most starters stop at a blank page or a dashboard of numbers that do nothing. This one is a small working app: five pages, a form and a board, reading and writing the same data, so every pattern you need has a live example to copy.

- **Navigation that feels instant.** Loaders start their requests before the page renders, and hovering a link already fetches it. Heavy parts, such as the chart and the command menu, load on first use.
- **Changes that show at once.** Move a task and the board follows before the server answers. When the server says no, the task goes back and a message says why.
- **The address holds the view.** Search, filters, sorting and the page live in the URL, checked with Zod, so a shared link opens the same table.
- **A fake API, no backend needed.** It answers in the browser with a real network's delays and refusals, and the tests use it too. Set `VITE_API_URL` and it is gone from the app.
- **Works without a mouse.** Everything you can drag on the board you can also move by keyboard or from a dialog, with every step announced.
- **A design system that enforces itself.** [`@shadcn/lint`](https://github.com/shadcn-ui/lint) reports raw colours, arbitrary values and restyled components during lint checks.
- **Optimized for coding agents.** `CLAUDE.md` holds every convention, `AGENTS.md` points to it, and four vendored skills keep Claude Code, Codex and Cursor on pattern.

## What to look at

| Page        | What it shows                                                                      |
| ----------- | ---------------------------------------------------------------------------------- |
| Projects    | A prefetched list                                                                  |
| A project   | A loader that waits, a real 404, drag and drop, optimistic changes with a rollback |
| Invoices    | A table sorted, filtered and paged by the server, selection, and Undo              |
| New Invoice | TanStack Form with Zod, a field that depends on another, and a live preview        |
| Activity    | An infinite list                                                                   |
| People      | Two views with an address each, sorted in the browser                              |
| Revenue     | One cached response read in several ways, and a chart that loads on first use      |

## Quick start

You need Node 24 or newer and [pnpm](https://pnpm.io) 12 or newer.

```bash
git clone https://github.com/7ovr/shadcn-vite-starter
cd shadcn-vite-starter
pnpm install
pnpm dev
```

Open http://localhost:5173. Installing also sets up the Git hooks that format and lint your changes on commit.

## What's inside

| Layer    | Choice                                                          |
| -------- | --------------------------------------------------------------- |
| Build    | Vite 8                                                          |
| UI       | React 19, shadcn/ui (`base-nova` style) on Base UI              |
| Styling  | Tailwind CSS v4 with light and dark theme tokens                |
| Language | TypeScript 7 in strict mode                                     |
| Routing  | TanStack Router, file-based and code-split per route            |
| Data     | TanStack Query and Axios                                        |
| Forms    | TanStack Form with Zod validation                               |
| Tables   | TanStack Table                                                  |
| Board    | dnd-kit                                                         |
| Charts   | Recharts, loaded with the first chart                           |
| Tests    | Vitest and Testing Library                                      |
| Lint     | Oxlint with [`@shadcn/lint`](https://github.com/shadcn-ui/lint) |
| Format   | oxfmt, which also sorts imports and Tailwind classes            |
| Hooks    | Lefthook, which formats and lints staged files on commit        |

## Scripts

| Command             | What it does                                     |
| ------------------- | ------------------------------------------------ |
| `pnpm dev`          | Start the dev server, with the TanStack devtools |
| `pnpm build`        | Typecheck, then build the site to `dist/`        |
| `pnpm preview`      | Serve the production build locally               |
| `pnpm test`         | Run the tests once                               |
| `pnpm test:watch`   | Run the tests and rerun them on every change     |
| `pnpm lint`         | Lint the code                                    |
| `pnpm lint:fix`     | Lint and fix what can be fixed automatically     |
| `pnpm typecheck`    | Check the types                                  |
| `pnpm format`       | Format every file                                |
| `pnpm format:check` | Check the formatting without changing files      |

CI runs `lint`, `format:check`, `typecheck`, `test` and `build` on pushes to master and on pull requests.

## Updating dependencies

Renovate can open updates every morning before 06:00 UTC, whenever the hosted service runs in that window. Stable minor and patch updates share one PR and merge once the required CI check passes. Major updates and 0.x packages need review. Releases must be at least 24 hours old, and Node and pnpm upgrades stay manual.

The shadcn CLI is pinned to an exact version, and Renovate raises the pin like any other update. Use `pnpm exec shadcn` to run the installed version rather than fetching `shadcn@latest`.

To update without waiting for Renovate, run:

```bash
pnpm update
pnpm outdated
pnpm audit
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

`pnpm update` stays within the ranges in `package.json`. Review any remaining outdated packages separately, especially major versions and 0.x minor releases. Commit `package.json` and `pnpm-lock.yaml` together when both change; `pnpm update` may only change the lockfile. CI verifies the frozen lockfile on every PR.

## Project layout

```
src/
├── routes/                     One file per page
│   ├── __root.tsx              The app shell, not found page and error page
│   ├── index.tsx               Projects
│   ├── projects/$projectId.tsx A project's board
│   ├── invoices/               The invoice table and New Invoice
│   ├── activity.tsx            Activity
│   ├── people.tsx              Clients and team
│   └── revenue.tsx             Revenue
├── components/
│   ├── app-shell.tsx           The shell: project switcher, search, account and navigation
│   ├── command-menu.tsx        The Ctrl+K command menu, loaded on first use
│   ├── data-table.tsx          Draws a TanStack table, or its skeleton
│   └── ui/                     shadcn/ui components and their variants
├── features/                   One folder per feature: API calls, queries, components, types
├── fake-api/                   The API that answers until you connect yours
├── integrations/               Axios, Query client, router, test setup
├── hooks/                      Shared React hooks: useTheme and useLazyDialog
├── lib/                        Shared helpers, config, navigation, page meta and the theme
├── types/                      Type declarations for environment variables
├── route-tree.gen.ts           Generated from src/routes, do not edit
├── index.tsx                   Starts the app
└── index.css                   Tailwind and the theme tokens
```

## Architecture

The app is a single-page application: the server sends one HTML file and the browser handles every page from there.

**Start-up.** `src/index.tsx` renders the app with the shared Query client and router from `src/integrations/`.

**Layout.** Every page renders inside the app shell in `src/components/app-shell.tsx`: a project switcher, search, the account menu and the pages. The pages sit under the header, and in a bar at the bottom of the screen on phones. That navigation and the command menu both read their entries from `src/lib/navigation.ts`.

**Pages.** The router builds its pages from the files in `src/routes/`. Each page is its own bundle, loaded when you first visit or hover a link to it. To add a page, create a file in `src/routes/` and add it to `NAV_ITEMS` in `src/lib/navigation.ts` with a label and an icon.

**Data.** Requests go through one Axios client and are cached by TanStack Query. A page's loader can start its requests before the page renders, so navigation stays instant.

**Features.** Keep each feature's API calls, queries, components and types together in `src/features/<name>/`.

### Connect your own API

1. Set `VITE_API_URL` in `.env`. The fake API stops answering, and its code is never downloaded.
2. Change the paths in each `src/features/<name>/api/api.ts`. If your responses have another shape, map them to the feature's types there; nothing else needs to know.
3. Once every page reads from your backend, delete `src/fake-api/`, the `adapter` in `src/integrations/axios.ts` and the reset in `src/integrations/test-setup.ts`, and give the tests a fake of your own.

To make the app yours, change `SITE_NAME` in `src/lib/meta.ts`, the mark in `src/components/icons.tsx` and `public/favicon.svg`.

## Add blocks from 7Ovr

The 7Ovr registry is already set up in `components.json`. Install any free block by name:

```bash
pnpm exec shadcn add @7ovr/hero-2
```

The source lands in `src/components/blocks/`. If the CLI asks to overwrite a file in `src/components/ui/`, answer no: this starter's copies carry their own variants. Then run `pnpm format` and import the block into a page:

```tsx
import HeroBlock from '@/components/blocks/hero-2'
```

Browse every block at [7ovr.com/blocks](https://7ovr.com/blocks).

For Pro blocks, set `REGISTRY_TOKEN` in `.env` to the token from your 7Ovr account, then install from the Pro registry:

```bash
pnpm exec shadcn add @7ovr-pro/<name>
```

Building a landing page rather than an app? The [7Ovr Next.js Starter](https://7ovr.com/starters/nextjs) is the landing page of the same product.

## Working with coding agents

`CLAUDE.md` is the single source of truth for conventions: component patterns, the data-fetching rules, the design-system variants and the checks to run before finishing. `AGENTS.md` points every other agent to it.

Four skills are vendored into `.claude/skills/` for Claude Code and `.agents/skills/` for everything else: `vercel-react-best-practices`, `vercel-composition-patterns`, `shadcn` and `improve`. They are pinned in `skills-lock.json`. The TanStack Router and Table packages bring their own skills, which `pnpm install` links into the same folders.

## Environment variables

Copy `.env.example` to `.env` and fill in what you need. `.env` is ignored by Git.

| Variable         | Required | Used for                                                            |
| ---------------- | -------- | ------------------------------------------------------------------- |
| `VITE_API_URL`   | No       | Where API requests go. Empty, the built-in fake API answers.        |
| `REGISTRY_TOKEN` | No       | Installing 7Ovr Pro blocks. Read by the shadcn CLI, not by the app. |

Only variables starting with `VITE_` reach the app, as `import.meta.env.VITE_*`. They end up in the browser, so never put secrets in them.

With `VITE_API_URL=/api`, the dev server forwards every `/api` request to `http://localhost:8080`. Change the target in `vite.config.ts` if your backend runs elsewhere.

## Theme

Colours and fonts are CSS variables in `src/index.css`, with a light and a dark set: shadcn's neutral theme with Outfit. To change them all at once, apply a preset from [ui.shadcn.com/create](https://ui.shadcn.com/create). Status colours `success`, `warning`, `info` and `destructive` each come with a `-foreground` pair. Press `d` to switch between light and dark, or use the account menu.

The people, places and brands are made up, and every photo is generated.

## Deploy

`pnpm build` writes a static site to `dist/`. Because pages are handled in the browser, the host must answer every path with `index.html`, or refreshing any page but the home page returns a 404:

- **Vercel**: nothing to do, `vercel.json` already does this.
- **Netlify**: add a `public/_redirects` file containing `/* /index.html 200`.
- **Anything else**: set up a fallback to `index.html`.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the setup, the conventions and the checks to run, and report security problems privately as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). Made by [7Ovr](https://7ovr.com).
