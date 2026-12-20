import { createFileRoute, Link, usePrefetch } from 'clear-safe-router';

// Prefetch strategies: one link per strategy plus a programmatic trigger.
// Hovering a link (or the button) warms the target's loaders/cache; hovering
// then clicking performs a single loader run.
export const Route = createFileRoute('/prefetch')({
  component: () => {
    const prefetch = usePrefetch();
    return (
      <main className="page" data-testid="prefetch">
        <h1>Prefetch lab</h1>
        <Link to="/invoices/$invoiceId/" params={{ invoiceId: 'inv-1' }} prefetch="hover">hover</Link>{' '}
        <Link to="/clients/" prefetch="render">render</Link>{' '}
        <Link to="/products/$productId/" params={{ productId: 'p1' }} prefetch="viewport">viewport</Link>{' '}
        <Link to="/polling/" prefetch="none">none</Link>{' '}
        <button onClick={() => void prefetch('/clients/c1')}>programmatic</button>
      </main>
    );
  },
});
