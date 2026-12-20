import { Router, type ErrorFallbackProps } from 'clear-safe-router';
import type { QueryClient } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import { routeTree } from './routeTree.gen';

export function RetryErrorView({ error, invalidate }: ErrorFallbackProps) {
  return (
    <div role="alert">
      <p>{error.message}</p>
      <button onClick={() => void invalidate()}>Retry</button>
    </div>
  );
}

type Props = {
  queryClient?: QueryClient;
  context?: Record<string, unknown>;
  maxCacheSize?: number;
  isAnimated?: boolean;
  enableCacheSnapshot?: boolean;
  defaultPrefetch?: 'hover' | 'render' | 'viewport' | 'none' | 'auto';
  revalidateOnFocus?: boolean;
  revalidateOnReconnect?: boolean;
};

export function App(props: Props) {
  const router = (
    <Router
      routes={routeTree}
      errorFallback={RetryErrorView}
      context={props.context ?? (props.queryClient ? { queryClient: props.queryClient } : {})}
      maxCacheSize={props.maxCacheSize}
      isAnimated={props.isAnimated}
      enableCacheSnapshot={props.enableCacheSnapshot}
      defaultPrefetch={props.defaultPrefetch}
      revalidateOnFocus={props.revalidateOnFocus}
      revalidateOnReconnect={props.revalidateOnReconnect}
    />
  );
  if (props.queryClient) {
    return <QueryClientProvider client={props.queryClient}>{router}</QueryClientProvider>;
  }
  return router;
}
