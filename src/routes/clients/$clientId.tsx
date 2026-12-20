import { createFileRoute } from 'clear-safe-router';
import { api } from '../../api/mock';

export const Route = createFileRoute('/clients/$clientId')({
  loader: async ({ params }) => api.getClient(params.clientId),
  staleTime: 60_000,
  component: () => {
    const c = Route.useLoaderData() as { id: string; name: string };
    return <main data-testid="client-detail"><h1>{c.id}:{c.name}</h1></main>;
  },
});
