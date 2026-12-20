import { QueryClient } from '@tanstack/react-query';

/** One TanStack Query client for the app (and a fresh one per test mount).
 * The same instance goes into router context and QueryClientProvider — see
 * src/app.tsx — so loaders and components share one cache. */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 0, gcTime: 60_000 } },
  });
}

/** Missing-client helper from the external-cache recipe: loaders resolve the
 * client from router context and fail with a named, diagnosable error when
 * it was not provided, instead of an opaque undefined crash. */
export function getQueryClient(context: Record<string, unknown>): QueryClient {
  if (!(context.queryClient instanceof QueryClient)) {
    throw new Error('QueryClient is missing from router context — pass it via <Router context={{ queryClient }}>');
  }
  return context.queryClient;
}
