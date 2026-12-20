import { createFileRoute, Link } from 'clear-safe-router';

// Home: plain typed links (route ids checked at compile time).
export const Route = createFileRoute('/')({
  component: () => (
    <main className="page" data-testid="home">
      <h1>Acme — example app</h1>
      <p>A small CRM showing Clear Safe Router patterns end to end. Each section demonstrates one feature; see the README for the file-by-file pattern map.</p>
      <ul className="cards">
        <li><Link to="/invoices/">Invoices</Link> — typed search params, actions, optimistic UI, blocker</li>
        <li><Link to="/clients/">Clients</Link> — slow endpoints, pending states, hover prefetch</li>
        <li><Link to="/products/">Products</Link> — external cache (TanStack Query) recipe</li>
        <li><Link to="/guarded/">Guarded</Link> — beforeLoad guards and redirects</li>
        <li><Link to="/polling/">Polling</Link> — interval revalidation</li>
        <li><Link to="/prefetch">Prefetch lab</Link> — hover/render/viewport strategies</li>
        <li><Link to="/scroll/a">Scroll demo</Link> — layout-level scroll restoration</li>
        <li><Link to="/lazy/">Lazy route</Link> — code-split component</li>
      </ul>
    </main>
  ),
});
