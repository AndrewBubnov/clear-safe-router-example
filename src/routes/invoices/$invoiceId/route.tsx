import { createFileRoute, Outlet } from 'clear-safe-router';

export const Route = createFileRoute('/invoices/$invoiceId')({
  component: () => <Outlet />,
});
