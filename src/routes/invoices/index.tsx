import { createFileRoute, Link, useSearchParams } from 'clear-safe-router';
import { api } from '../../api/mock';
import type { Invoice } from '../../api/mock';

// List screen (id /invoices/). Search params drive the loader: changing the
// URL query re-runs it with the new filter (the loader key includes search).
// Hooks run unconditionally before any early return.
export const Route = createFileRoute('/invoices/')({
  // `actions` is a factory receiving route args (params, context, ...).
  // A plain record object would silently never resolve at submit time.
  actions: () => ({
    create: async ({ amount }: { amount: number }) => api.createInvoice({ amount, title: `New${amount}` }),
    remove: async ({ id }: { id: string }) => api.deleteInvoice(id),
    setStatusById: async ({ id, status }: { id: string; status: Invoice['status'] }) => api.patchInvoice(id, { status }),
  }),
  loader: async ({ search }) => {
    const rows = await api.listInvoices({ q: search.q, status: search.status });
    return rows;
  },
  staleTime: 0,
  component: () => {
    const rows = Route.useLoaderData() as Invoice[];
    const { searchParams, setSearchParams } = useSearchParams();
    const q = searchParams.get('q') ?? '';
    return (
      <main className="page" data-testid="invoice-list">
        <h1>Invoices</h1>
        <label>
          filter <input aria-label="q" value={q} onChange={e => setSearchParams('q', e.target.value)} />
        </label>
        <ul>
          {rows.map(r => (
            <li key={r.id}>
              <Link to="/invoices/$invoiceId/" params={{ invoiceId: r.id }}>{r.id}:{r.title}:{r.status}:{r.priority}</Link>
            </li>
          ))}
        </ul>
        <p data-testid="list-count">{rows.length}</p>
      </main>
    );
  },
});
