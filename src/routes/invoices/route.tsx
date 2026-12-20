import { createFileRoute, Outlet } from 'clear-safe-router';
import { api } from '../../api/mock';

// Section layout route (id /invoices). Own loader (parent level) and own
// bound action — callable from child screens via getRoute('/invoices').
export const Route = createFileRoute('/invoices')({
  loader: async () => {
    const rows = await api.listInvoices();
    return { sectionTotal: rows.length };
  },
  actions: () => ({
    // Same name as the leaf detail's action on purpose: the distinct return
    // value shows exactly which route's action a caller invoked.
    setStatus: async (data: { id: string; status: string }) => {
      const inv = await api.patchInvoice(data.id, { status: data.status as never });
      return { from: 'parent' as const, inv };
    },
  }),
  layout: ({ children }) => (
    <section data-testid="invoices-layout">
      <span>invoices section</span>
      {children}
    </section>
  ),
  component: () => <Outlet />,
});
