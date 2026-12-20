import { createFileRoute } from 'clear-safe-router';
import { api } from '../../api/mock';

// The clients endpoint is slow (~300ms in the mock), so this list shows its
// pendingFallback on first load and while prefetching.
export const Route = createFileRoute('/clients/')({
  loader: async () => api.listClients(),
  staleTime: 60_000,
  pendingFallback: <p data-testid="client-list-pending">Loading clients…</p>,
  component: () => {
    const rows = Route.useLoaderData() as { id: string; name: string }[];
    return (
      <main className="page" data-testid="client-list">
        <h1>Clients</h1>
        <ul>{rows.map(c => <li key={c.id}>{c.id}:{c.name}</li>)}</ul>
      </main>
    );
  },
});
