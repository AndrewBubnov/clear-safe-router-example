import { createFileRoute, Link } from 'clear-safe-router';
import { api } from '../../api/mock';
import { getQueryClient } from '../../api/queryClient';

// Flagged external-cache list: the loader delegates freshness/storage to
// TanStack Query — it re-runs on navigation, but `qc.query` serves the
// external cache while its staleTime is fresh.
export const Route = createFileRoute('/products/')({
  loader: async ({ context }) => {
    const qc = getQueryClient(context);
    return qc.query({ queryKey: ['products'], queryFn: () => api.listProducts(), staleTime: 30_000 });
  },
  component: () => {
    const rows = Route.useLoaderData() as { id: string; title: string }[];
    return (
      <main className="page" data-testid="product-list">
        <h1>Products</h1>
        <ul>
          {rows.map(p => (
            <li key={p.id}><Link to="/products/$productId/" params={{ productId: p.id }}>{p.id}:{p.title}</Link></li>
          ))}
        </ul>
      </main>
    );
  },
});
