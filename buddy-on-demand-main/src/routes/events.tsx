import { createFileRoute } from '@tanstack/react-router';
import { ArrowRight, BrainCircuit, Code2, FileText, Film, Music4, Users2 } from 'lucide-react';
import { NON_TECHNICAL_EVENTS, TECHNICAL_EVENTS } from '@/lib/events';

const iconMap = {
  brain: BrainCircuit,
  'file-text': FileText,
  code: Code2,
  film: Film,
  users: Users2,
  user: Music4,
};

export const Route = createFileRoute('/events')({
  component: EventsPage,
});

function EventsPage() {
  const eventGroups = [
    { title: 'Technical Events', events: TECHNICAL_EVENTS },
    { title: 'Non-Technical Events', events: NON_TECHNICAL_EVENTS },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.28em] text-primary">Event lineup</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Built for creators, coders, performers, and problem-solvers.
        </h1>
      </div>

      <div className="mb-12 rounded-2xl border border-primary/30 bg-primary/5 p-5 text-center text-sm text-muted-foreground shadow-[0_0_40px_rgba(255,107,0,0.15)]">
        <span className="font-semibold text-primary">Notice:</span> Each participant can select a maximum of 2 events across both categories combined.
      </div>

      <div className="space-y-12">
        {eventGroups.map((group) => (
          <section key={group.title}>
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold text-white">{group.title}</h2>
              <div className="h-px flex-1 bg-border" />
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {group.events.map((event) => {
                const Icon = iconMap[event.icon as keyof typeof iconMap] ?? SparklesIcon;
                return (
                  <article
                    key={event.id}
                    className="group rounded-2xl border border-border bg-card/80 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_0_28px_rgba(255,107,0,0.12)]"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/30">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-primary">
                        {group.title === 'Technical Events' ? 'Technical' : 'Non-Technical'}
                      </span>
                    </div>

                    <h3 className="mb-2 text-xl font-semibold text-white">{event.title}</h3>
                    <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{event.description}</p>

                    <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                      <span className="inline-flex items-center rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs text-muted-foreground">
                        {event.teamSizeLabel}
                      </span>
                      <ArrowRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return <div className={className}>✦</div>;
}
