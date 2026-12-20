# Clear Safe Router — example app

A small CRM (invoices, clients, products) showing
[Clear Safe Router](https://github.com/AndrewBubnov/clear-safe-router) patterns
end to end in one coherent app: file-based routes, typed navigation and search
params, loaders with caching, guards, actions and optimistic UI, blockers,
prefetching, scroll restoration, and the TanStack Query external-cache recipe.

The router's own [playground](https://clear-safe-router.vercel.app/) demos each
feature in isolation; this repository shows them working together in an
application-shaped codebase you can clone and adapt.

## Run it

```bash
npm install
npm run generate   # regenerate src/routeTree.gen.ts from src/routes (also runs via the Vite plugin on dev/build)
npm run dev        # or: npm run build / npm run typecheck / npm test
```

Routes are files under `src/routes/` — the Vite plugin
(`clear-safe-router/vite`) generates the route tree and the typed route
registry before typechecking, so generate first after adding or removing a
route file. Never hand-edit `src/routeTree.gen.ts`.

Two generator rules worth knowing up front (both are easy to trip over when
setting up a new app):

- **Every `.tsx` file under `src/routes/` becomes a route.** Keep components
  and pages elsewhere (`src/pages/`, as the lazy page here) — a stray file in
  `routes/` silently joins the tree, and filenames matter literally (the
  catch-all is `$.tsx`, not `$tsx.tsx`, which is a valid `$tsx` param route).
- **Folders need a `route.tsx` parent.** The tree nests by directory, so each
  section folder (`invoices/`, `clients/`, …) declares its layout route in
  `route.tsx`, with `index.tsx` / `$param.tsx` files nested under it.

## Pattern map

| Area | Where to look | Pattern it demonstrates |
|---|---|---|
| App shell | `src/routes/__root.tsx`, `src/app.tsx` | Root layout with nav; one `<Router>`, `errorFallback` with a ready-made retry, router `context` carrying the query client |
| Invoices list | `src/routes/invoices/index.tsx` | Search params in the URL drive the loader (`useSearchParams`); typed `Link` params; actions as a factory |
| Invoice detail | `src/routes/invoices/$invoiceId/index.tsx` | Leaf actions via factory params, optimistic UI with `useRouteActionState`, global hook resolving the leaf |
| Bound parent action | `src/routes/invoices/route.tsx` | The section route's own `setStatus` action, callable from the detail screen via `getRoute('/invoices').useAction(...)` |
| Edit form | `src/routes/invoices/$invoiceId/edit.tsx` | `useBlocker` — dirty forms block navigation (including Back/Forward) until `proceed()`/`reset()` |
| Clients | `src/routes/clients/` | Slow endpoints (~300ms), `pendingFallback`, hover prefetch warming |
| Guarded area | `src/routes/guarded/` | `beforeLoad` guards: parent section guard with redirect to `/login`; the async guard on `/guarded/secret` keeps protected UI unmounted until it passes |
| Products (external cache) | `src/routes/products/` | `externalCache: true` section (inherited, with an opt-out child): loaders delegate freshness to a real TanStack Query client passed via router context; optimistic rename with rollback in `$productId/index.tsx` |
| Polling | `src/routes/polling/index.tsx` | `pollingInterval` re-runs the loader while the route is active |
| Prefetch lab | `src/routes/prefetch.tsx` | Per-link `hover` / `render` / `viewport` / `none` strategies plus programmatic `usePrefetch()`; navigating mid-prefetch shares the in-flight loader run |
| Scroll demo | `src/routes/scroll/` | Layout-level `scrollRestoration` covering children; a child with `false` mutes it |
| Lazy route | `src/routes/lazy/index.tsx` | Code-split component with `pendingFallback` |
| Not found | `src/routes/$.tsx` | Catch-all route |

Exact route-id note: index routes carry a trailing slash (`/invoices/`), which
is a different id from their section layout (`/invoices`). Address the index by
its canonical id — `getRoute('/invoices/')` — when a layout route exists;
the bare spelling only resolves to the index when no exact route has that id.

## Tests

`tests/smoke.test.tsx` walks the everyday flows (navigation, search filter,
deep entry, error recovery). `tests/patterns.test.tsx` pins the non-obvious
behaviours: guard-flash, prefetch/navigation flight sharing, bound vs leaf
actions, double-submit deduplication, invalidate-by-pathname, the blocker
proceed/reset cycle, and the external-cache optimistic recipe including
rollback.

`tests/helpers.tsx` shows the isolation routine for a process-global router:
reseed the mock, `resetRouterState()`, then set the URL — all before mounting
(`resetRouterState` does not reset `RouterEnv` or `routerConfig`). Its
`navigate()` helper also shows the async-test idiom: wrap navigations in
`await act(async () => ...)` (and always await that act — a floating
`void act(...)` poisons the act scope for later assertions).

## Version pinning

`clear-safe-router` is pinned as `^3.5.3` with the lockfile committed, so
`npm ci` is reproducible. CI runs generate → typecheck → test → build on every
push/PR against the locked version, plus a weekly job that updates within the
caret range (`npm update clear-safe-router`) and runs the same checks — a red
weekly run means a new 3.x release broke something here, and the lockfile bump
happens only after that run is green. A new major version is adopted
deliberately, never automatically.

## Intentionally not here

- **No backend.** `src/api/mock.ts` is an in-memory fake with two slowed-down
  endpoints (clients) so pending states are visible; swap it for real fetches.
- **No failure/deferred test controls.** The full stress harness this example
  was distilled from (manual deferreds, failure injection, wire-log evidence)
  is a testing tool, not application code; pattern tests here control timing
  locally (spies, context flags, the slow clients endpoint).
- **No SSR.** The router's React surface is a client-side SPA router.
