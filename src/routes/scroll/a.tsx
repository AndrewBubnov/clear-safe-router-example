import { createFileRoute, Link } from 'clear-safe-router';

export const Route = createFileRoute('/scroll/a')({
  component: () => (
    <main data-testid="scroll-a">
      <h1>Scroll A</h1>
      <div style={{ height: 2000 }}>tall</div>
      <Link to="/scroll/b">to B</Link>
    </main>
  ),
});
