import { createFileRoute, useBlocker } from 'clear-safe-router';
import { useState } from 'react';

// Edit screen (id /invoices/$invoiceId/edit) — blocker demo (H).
// E4 deep link surface: /invoices/:id/edit must run ancestor loaders.
export const Route = createFileRoute('/invoices/$invoiceId/edit')({
  component: EditPage,
});

function EditPage() {
  const params = Route.useParams();
  const [dirty, setDirty] = useState(false);
  const blocker = useBlocker(() => dirty);
  return (
    <main data-testid="invoice-edit">
      <h1>Edit {params.invoiceId}</h1>
      <label>
        dirty <input aria-label="dirty" type="checkbox" checked={dirty} onChange={e => setDirty(e.target.checked)} />
      </label>
      <p data-testid="blocker-state">{blocker.state}</p>
      {blocker.state === 'blocked' && (
        <div>
          <span>blocked</span>
          <button onClick={() => void blocker.proceed()}>proceed</button>
          <button onClick={() => blocker.reset()}>stay</button>
        </div>
      )}
    </main>
  );
}
