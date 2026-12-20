import { createFileRoute, Outlet } from 'clear-safe-router';

export const Route = createFileRoute('/products/$productId')({
  component: () => <Outlet />,
});
