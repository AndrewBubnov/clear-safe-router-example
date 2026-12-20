import { createFileRoute, Outlet } from 'clear-safe-router';

export const Route = createFileRoute('/polling')({
  component: () => <Outlet />,
});
