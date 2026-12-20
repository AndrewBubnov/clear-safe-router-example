import { createFileRoute, Outlet } from 'clear-safe-router';

// External-cache section: flag declared once here, inherited by children
// (a child can opt out with externalCache: false — see legacy.tsx).
export const Route = createFileRoute('/products')({
  externalCache: true,
  layout: ({ children }) => (
    <section data-testid="products-layout"><span>products section</span>{children}</section>
  ),
  component: () => <Outlet />,
});
