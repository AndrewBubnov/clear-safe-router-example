import { createFileRoute, lazy } from 'clear-safe-router';

export const Route = createFileRoute('/lazy/')({
  loader: async () => ({ lazy: true }),
  pendingFallback: <p data-testid="lazy-pending">loading lazy</p>,
  component: lazy(() => import('../../pages/LazyPage')),
});
