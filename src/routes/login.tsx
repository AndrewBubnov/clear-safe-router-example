import { createFileRoute, useNavigate } from 'clear-safe-router';
import { auth } from '../api/mock';

// The guarded section redirects here while logged out (see guarded/route.tsx).
// This demo's "login" is a single click flipping the mock auth flag.
export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  return (
    <main className="page" data-testid="login">
      <h1>Login</h1>
      <p>You are logged out. The guarded area redirects here.</p>
      <button
        onClick={() => {
          auth.set(true);
          void navigate('/guarded/');
        }}
      >
        Log in
      </button>
    </main>
  );
}
