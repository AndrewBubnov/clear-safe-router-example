import { createFileRoute } from 'clear-safe-router';

export const Route = createFileRoute('/$')({
  component: () => <main data-testid="notfound"><h1>Not found</h1></main>,
});
