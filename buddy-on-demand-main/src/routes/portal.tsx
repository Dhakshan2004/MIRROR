import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export const Route = createFileRoute('/portal')({
  component: PortalPage,
});

function PortalPage() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate({ to: '/admin', replace: true });
  }, [navigate]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary">Redirecting</p>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Opening admin access…</h1>
      <p className="mt-3 text-muted-foreground">This portal has been moved to the admin-only registration dashboard.</p>
    </div>
  );
}
