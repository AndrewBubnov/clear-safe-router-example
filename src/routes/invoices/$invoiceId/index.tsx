import { createFileRoute, getRoute, Link, useAction, useRouteActionState } from 'clear-safe-router';
import { api } from '../../../api/mock';
import { useState } from 'react';
import type { Invoice } from '../../../api/mock';

// Detail screen (id /invoices/$invoiceId/). Leaf actions are declared here
// via the factory's params. The parent section route declares an action with
// the same name (setStatus) — the buttons below show which action actually
// ran: the global hook resolves the leaf, getRoute(id) is bound to its route.
export const Route = createFileRoute('/invoices/$invoiceId/')({
  loader: async ({ params }) => api.getInvoice(params.invoiceId),
  staleTime: 60_000,
  actions: ({ params }) => ({
    setStatus: async (data: { status: string }) => {
      const inv = await api.patchInvoice(params.invoiceId, { status: data.status as Invoice['status'] });
      return { from: 'leaf' as const, inv };
    },
    setPriority: async (data: { priority: string }) => {
      const inv = await api.patchInvoice(params.invoiceId, { priority: data.priority as Invoice['priority'] });
      return { from: 'leaf' as const, inv };
    },
  }),
  component: DetailPage,
});

function DetailPage() {
  const inv = Route.useLoaderData() as Invoice;
  const params = Route.useParams();
  const [override, setOverride] = useState<Record<string, string>>({});
  const { run } = useRouteActionState('setStatus');
  const globalSetStatus = useAction('setStatus');
  const parentSetStatus = getRoute('/invoices').useAction('setStatus');
  const [lastFrom, setLastFrom] = useState('');
  const shownStatus = override[inv.id] ?? inv.status;

  const optimistic = async (status: string) => {
    setOverride(prev => ({ ...prev, [inv.id]: status }));
    try {
      await run({ status });
    } finally {
      setOverride(prev => {
        const { [inv.id]: _dropped, ...rest } = prev;
        return rest;
      });
    }
  };

  return (
    <main className="page" data-testid="invoice-detail">
      <h1>Invoice {params.invoiceId}</h1>
      <p data-testid="detail-status">{shownStatus}</p>
      <p data-testid="detail-priority">{inv.priority}</p>
      <button onClick={() => void optimistic('paid')}>pay</button>
      <button onClick={() => void globalSetStatus({ status: 'sent' })}>send-global</button>{' '}
      <button
        onClick={() => void parentSetStatus({ id: inv.id, status: 'overdue' }).then((r) => setLastFrom(r.from))}
      >
        send-parent
      </button>
      <p data-testid="action-from">{lastFrom}</p>
      <Link to="/invoices/">back to list</Link>{' '}
      <Link toRaw={`/invoices/${inv.id}/edit`}>edit</Link>
    </main>
  );
}
