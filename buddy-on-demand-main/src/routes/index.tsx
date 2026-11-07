import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, CalendarCheck2, Sparkles, Trophy, Users2, Zap } from 'lucide-react';
import { EVENTS } from '@/lib/events';

// No head() here: the home route inherits title/description/og/twitter from
// __root.tsx, and ships no og:image so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute('/')({
  component: Index,
});

const highlights = [
  { label: 'Events', value: '6+' },
  { label: 'Teams', value: '100+' },
  { label: 'Participants', value: '500+' },
  { label: 'Experience', value: '1 Day' },
];

function Index() {
  const preview = EVENTS.slice(0, 3);

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="absolute -left-12 top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute right-0 top-40 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              College Symposium 2026
            </div>
            <h1 className="max-w-xl text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              MIRROR <span className="text-gradient">2K26</span>
            </h1>
            <p className="mt-5 max-w-xl text-xl font-medium text-orange-200">
              Unleash Your Talent. Challenge Your Limits. Create Your Moment.
            </p>
            <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground">
              Step into a world of innovation, creativity, competition, and unforgettable experiences. Join us at MIRROR 2K26 and showcase your skills.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/events" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition hover:bg-primary/90">
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center rounded-full border border-border bg-background/60 px-6 py-3.5 font-semibold text-foreground transition hover:border-primary/60">
                Register Now
              </Link>
            </div>
          </div>

          <div className="relative flex min-h-[420px] w-full items-center justify-center overflow-hidden bg-[#070606] p-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,130,62,0.08),transparent_52%)]" />
            <div className="absolute inset-0 bg-grid opacity-30" />

            <div className="relative z-10 flex h-[320px] w-[420px] max-w-full items-center justify-center">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full rounded-none object-cover bg-black"
                src="/hero-video.mp4"
              />
            </div>
          </div>
        </section>

        <section className="mt-16 grid gap-4 md:grid-cols-4">
          {highlights.map((item) => (
            <div key={item.label} className="rounded-2xl border border-border bg-card/80 p-4 text-center shadow-[0_0_30px_rgba(255,107,0,0.08)]">
              <p className="text-2xl font-extrabold text-primary">{item.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </section>

        <section className="mt-20 grid gap-6 lg:grid-cols-3">
          <FeatureCard icon={CalendarCheck2} title="Innovation meets execution" description="From tech showcases to artistic performances, MIRROR 2K26 celebrates bold ideas and talented minds." />
          <FeatureCard icon={Users2} title="Collaboration & energy" description="Build teams, compete with confidence, and showcase your creativity across multiple disciplines." />
          <FeatureCard icon={Trophy} title="Recognition that matters" description="From event winners to unforgettable experiences, every participant is given a chance to shine." />
        </section>
      </div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: typeof Zap; title: string; description: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card/80 p-6 transition hover:border-primary/40 hover:shadow-[0_0_35px_rgba(255,107,0,0.12)]">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/30">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-xl font-semibold text-white">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">{description}</p>
    </div>
  );
}
