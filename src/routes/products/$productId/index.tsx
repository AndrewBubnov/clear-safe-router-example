import { createFileRoute } from 'clear-safe-router';
import { api } from '../../../api/mock';
import { getQueryClient } from '../../../api/queryClient';
import { useQueryClient } from '@tanstack/react-query';

// External-cache detail: the optimistic recipe — write the external cache
// first, run the bound router action (its auto-invalidation re-runs this
// loader, which serves the optimistic value), then invalidate the fact;
// roll the external cache back if the action fails.
export const Route = createFileRoute('/products/$productId/')({
  loader: async ({ context, params }) => {
    const qc = getQueryClient(context);
    return qc.query({
      queryKey: ['product', params.productId],
      queryFn: () => api.getProduct(params.productId),
      staleTime: 30_000,
    });
  },
  actions: ({ params }) => ({
    rename: async (data: { title: string }) => {
      const p = await api.patchProduct(params.productId, { title: data.title });
      return p;
    },
  }),
  component: ProductPage,
});

function ProductPage() {
  const p = Route.useLoaderData() as { id: string; title: string; price: number };
  const rename = Route.useAction('rename');
  const qc = useQueryClient();
  const onRename = async (title: string) => {
    const previous = qc.getQueryData(['product', p.id]) as { id: string; title: string; price: number } | undefined;
    qc.setQueryData(['product', p.id], previous ? { ...previous, title } : previous);
    try {
      await rename({ title });
      void qc.invalidateQueries({ queryKey: ['product', p.id] });
    } catch {
      qc.setQueryData(['product', p.id], previous);
    }
  };
  return (
    <main className="page" data-testid="product-detail">
      <h1>{p.id}:{p.title}</h1>
      <button onClick={() => void onRename('Renamed')}>rename</button>
    </main>
  );
}
