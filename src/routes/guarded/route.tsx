import { createFileRoute, Outlet } from 'clear-safe-router';
import { auth } from '../../api/mock';

// Guarded section (id /guarded). The guard reads router context `authed`
// when provided, falling back to the mock auth flag; denying redirects to
// /login with replace, so no history entry is left for the guarded URL.
export const Route = createFileRoute('/guarded')({
  beforeLoad: ({ context, redirect }) => {
    const ok = (context.authed as boolean | undefined) ?? auth.isAuthed();
    if (!ok) return redirect('/login');
  },
  layout: ({ children }) => (
    <section data-testid="guarded-layout"><span>guarded section</span>{children}</section>
  ),
  component: () => <Outlet />,
});

