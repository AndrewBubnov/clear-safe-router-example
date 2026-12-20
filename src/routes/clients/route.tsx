import { createFileRoute, Outlet } from 'clear-safe-router';

export const Route = createFileRoute('/clients')({
  layout: ({ children }) => (
    <section data-testid="clients-layout"><span>clients section</span>{children}</section>
  ),
  component: () => <Outlet />,
});
