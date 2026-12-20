import { createFileRoute, Outlet } from 'clear-safe-router';

export const Route = createFileRoute('/lazy')({
  component: () => <Outlet />,
});
