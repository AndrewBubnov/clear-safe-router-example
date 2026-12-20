import { createFileRoute } from 'clear-safe-router';
import { api } from '../../api/mock';

// Distinct wire path (/clients/c1) so E/D guard-revalidation rows can count
// guarded-loader executions unambiguously.
export const Route = createFileRoute('/guarded/')({
  loader: async () => api.getClient('c1'),
  component: () => {
    const c = Route.useLoaderData() as { id: string; name: string };
    return <main data-testid="guarded-home"><h1>Guarded home {c.name}</h1></main>;
  },
});
