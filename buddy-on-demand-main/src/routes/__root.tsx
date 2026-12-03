import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import appCss from '../styles.css?url';
import { reportLovableError } from '../lib/lovable-error-reporting';

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'MIRROR 2K27 | College Symposium' },
      { name: 'description', content: 'Premium college symposium website for MIRROR 2K27.' },
      { name: 'author', content: 'MIRROR 2K27' },
      { property: 'og:title', content: 'MIRROR 2K27 | College Symposium' },
      { property: 'og:description', content: 'Unleash your talent, challenge your limits, create your moment.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:site', content: '@MIRROR2K27' },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-background text-foreground antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <QueryClientProvider client={queryClient}>
      <div className="relative isolate min-h-screen bg-background text-foreground">
        <ScrollProgress />
        <DustParticles />
        <div className="relative z-10">
          <Navbar />
          <main className="min-h-[calc(100vh-8rem)]">
            <div key={pathname} className="route-enter">
              <Outlet />
            </div>
          </main>
          <Footer />
        </div>
      </div>
    </QueryClientProvider>
  );
}

function ScrollProgress() {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateProgress = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(progress, 1)})`;
      }
    };

    let frame = 0;
    const handleScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        updateProgress();
        frame = 0;
      });
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateProgress);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={progressRef} className="page-scroll-progress" aria-hidden="true" />;
}

function DustParticles() {
  const [particleCount, setParticleCount] = useState(72);

  useEffect(() => {
    const mobileBreakpoint = window.matchMedia('(max-width: 639px)');
    const updateParticleCount = () => {
      setParticleCount(mobileBreakpoint.matches ? 72 : 240);
    };

    updateParticleCount();
    mobileBreakpoint.addEventListener('change', updateParticleCount);
    return () => mobileBreakpoint.removeEventListener('change', updateParticleCount);
  }, []);

  return (
    <div className="dust-field" aria-hidden="true">
      {Array.from({ length: particleCount }, (_, index) => (
        <span
          key={index}
          className="dust-particle"
          style={{
            left: `${(index * 43 + 7) % 100}%`,
            top: `${(index * 67 + 11) % 100}%`,
            animationDelay: `${-((index * 0.31) % 14)}s`,
            animationDuration: `${8 + (index % 7)}s`,
          }}
        />
      ))}
    </div>
  );
}
