import { act, render } from '@testing-library/react';
import { resetRouterState } from 'clear-safe-router/core';
import { routerRuntime } from 'clear-safe-router';
import { App } from '../src/app';
import { resetMockData } from '../src/api/mock';
import { makeQueryClient } from '../src/api/queryClient';
import type { QueryClient } from '@tanstack/react-query';

export type RenderOpts = {
  queryClient?: QueryClient;
  context?: Record<string, unknown>;
  defaultPrefetch?: 'hover' | 'render' | 'viewport' | 'none' | 'auto';
};

/**
 * Test isolation for a process-global router singleton, in contract order:
 * reset the mock backend, then reset the router, then set the URL — all
 * before the app mounts. `resetRouterState()` does not reset RouterEnv or
 * routerConfig; this app's mounting applies config per render instead.
 */
export function resetAll(url = '/') {
  resetMockData();
  resetRouterState();
  window.history.replaceState({}, '', url);
}

/** Mount the app with a fresh QueryClient (same instance in router context
 * and QueryClientProvider, wired inside <App>). Prefetch is off by default
 * so per-test wire counts stay unambiguous unless a test opts in. */
export function renderApp(opts: RenderOpts = {}) {
  const queryClient = opts.queryClient ?? makeQueryClient();
  const utils = render(
    <App
      queryClient={queryClient}
      context={opts.context}
      defaultPrefetch={opts.defaultPrefetch ?? 'none'}
    />,
  );
  return { ...utils, queryClient };
}

export async function navigate(path: string) {
  await act(async () => {
    await routerRuntime.navigate(path);
  });
}

/** Flush already-resolution microtasks / effects (not timers). */
export async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}
