import { createFileRoute } from 'clear-safe-router';
import { api } from '../../api/mock';

// Opt-out child under the flagged section (externalCache: false).
// Router-cache freshness applies here again (O flag-inheritance row).
export const Route = createFileRoute('/products/legacy')({
  externalCache: false,
  loader: async () => api.listProducts(),
  staleTime: 60_000,
  component: () => {
    const rows = Route.useLoaderData() as { id: string }[];
    return <main data-testid="product-legacy"><p>{rows.map(r => r.id).join(',')}</p></main>;
  },
});
