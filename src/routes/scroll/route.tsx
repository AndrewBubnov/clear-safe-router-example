import { createFileRoute, Outlet } from 'clear-safe-router';

// Layout-level scroll restoration (J): declared on parent, covers siblings.
export const Route = createFileRoute('/scroll')({
  scrollRestoration: true,
  layout: ({ children }) => (
    <section data-testid="scroll-layout"><span>scroll section</span>{children}</section>
  ),
  component: () => <Outlet />,
});
