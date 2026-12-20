import { createFileRoute } from 'clear-safe-router';
import { api } from '../../api/mock';

// Guarded loaderless route. Its guard revalidates the session against the
// (slow) clients endpoint before allowing access — while that async guard is
// pending, this component is NOT mounted and no snapshot publishes it: the
// previous screen stays visible until the whole guard chain passes.
export const Route = createFileRoute('/guarded/secret')({
  beforeLoad: async ({ context }) => {
    await api.getClient('c1'); // simulated session revalidation (~300ms)
    if (context.guardThrow) throw new Error('secret guard denied (guardThrow)');
  },
  optimistic: true,
  component: () => (
    <main className="page" data-testid="guarded-secret">
      <h1>Secret</h1>
      <p>Protected content — rendered only after the guard passed.</p>
    </main>
  ),
});
