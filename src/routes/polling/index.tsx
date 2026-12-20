import { createFileRoute } from 'clear-safe-router';
import { api } from '../../api/mock';

// Polling screen: while this route is active, the loader re-runs on the
// interval (and stops when you navigate away).
export const Route = createFileRoute('/polling/')({
  loader: async () => api.listInvoices(),
  pollingInterval: 1000,
  component: () => {
    const rows = Route.useLoaderData() as { id: string }[];
    return <main data-testid="polling"><p data-count>{rows.length}</p><p>{rows.map(r => r.id).join(',')}</p></main>;
  },
});
