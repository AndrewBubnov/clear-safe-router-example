import { createFileRoute, Link, Outlet } from 'clear-safe-router';

// Root layout: the app shell. Required by the generator — every route tree
// starts from the __root__ route rendered in src/main.tsx's <Router>.
export const Route = createFileRoute('__root__')({
  component: () => (
    <div className="shell">
      <header className="topbar" data-testid="shell">
        <Link className="brand" to="/">Acme</Link>
        <nav>
          <Link to="/invoices/">Invoices</Link>{' '}
          <Link to="/clients/">Clients</Link>{' '}
          <Link to="/products/">Products</Link>{' '}
          <Link to="/guarded/">Guarded</Link>{' '}
          <Link to="/polling/">Polling</Link>
        </nav>
      </header>
      <Outlet />
    </div>
  ),
});
