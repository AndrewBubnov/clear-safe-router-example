import { createFileRoute, Link } from 'clear-safe-router';

export const Route = createFileRoute('/scroll/b')({
  scrollRestoration: false,
  component: () => (
    <main data-testid="scroll-b">
      <h1>Scroll B (muted)</h1>
      <div style={{ height: 2000 }}>tall</div>
      <Link to="/scroll/a">to A</Link>
    </main>
  ),
});
