import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, BrainCircuit, ChevronDown, Code2, Download, ExternalLink, FileText, Film, Music4, Upload, Users2 } from 'lucide-react';
import { useState } from 'react';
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
  const [showUploadOptions, setShowUploadOptions] = useState(false);
  const eventGroups = [
    { title: 'Technical Events', events: TECHNICAL_EVENTS },
    { title: 'Non-Technical Events', events: NON_TECHNICAL_EVENTS },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="route-heading mb-10 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.28em] text-primary">Event lineup</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Built for creators, coders, performers, and problem-solvers.
        </h1>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="/Mirror-2027_Event-Rules.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-amber-400/10 px-5 py-3 text-sm font-bold text-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.28),0_0_40px_rgba(245,158,11,0.10)] transition hover:border-amber-200 hover:bg-amber-400/20 hover:text-amber-200 hover:shadow-[0_0_24px_rgba(251,191,36,0.42),0_0_52px_rgba(245,158,11,0.16)] sm:w-auto"
            aria-label="Explore MIRROR-2K27 event rules in a new tab"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Explore Rules
          </a>
          <a
            href="/Mirror-2027_Event-Rules.pdf"
            download="Mirror-2027_Event-Rules.pdf"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-gradient-to-r from-amber-300/15 to-yellow-500/10 px-5 py-3 text-sm font-bold text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.16)] transition hover:border-amber-300 hover:from-amber-300/25 hover:to-yellow-500/20 hover:text-amber-100 hover:shadow-[0_0_24px_rgba(251,191,36,0.32)] sm:w-auto"
            aria-label="Download MIRROR-2K27 event rules PDF"
          >
            <Download className="h-4 w-4 text-amber-300" aria-hidden="true" />
            Download PDF
          </a>
          <button
            type="button"
            onClick={() => setShowUploadOptions((current) => !current)}
            aria-expanded={showUploadOptions}
            aria-controls="event-upload-options"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-amber-400/10 px-5 py-3 text-sm font-bold text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.22)] transition hover:border-amber-200 hover:bg-amber-400/20 hover:text-amber-200 hover:shadow-[0_0_24px_rgba(251,191,36,0.38)] sm:w-auto"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Click To Upload Your File of PPT &amp; Short Film
            <ChevronDown className={`h-4 w-4 transition-transform ${showUploadOptions ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
        {showUploadOptions && (
          <div id="event-upload-options" className="mx-auto mt-4 flex max-w-xl flex-col gap-3 sm:flex-row">
            <a
              href="https://forms.gle/L1AgpE3SvDj3dEN47"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300/70 bg-amber-300/10 px-5 py-3 text-sm font-bold text-amber-200 transition hover:border-amber-200 hover:bg-amber-300/20"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Upload Your PPT
            </a>
            <a
              href="https://forms.gle/mKfAk1HjfxMFC5r77"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300/80 bg-amber-400/10 px-5 py-3 text-sm font-bold text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.16)] transition hover:border-amber-200 hover:bg-amber-400/20 hover:text-amber-200"
            >
              <Film className="h-4 w-4" aria-hidden="true" />
              Upload Your Short Film
            </a>
          </div>
        )}
      </div>

      <div className="mb-12 rounded-2xl border border-primary/30 bg-primary/5 p-5 text-center text-sm text-muted-foreground shadow-[0_0_40px_rgba(147,51,234,0.15)]">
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
                    className={`event-route-card group relative rounded-2xl border border-border bg-card/80 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-[0_0_28px_rgba(147,51,234,0.12)] ${
                      event.id === 'quiz' ||
                      event.id === 'paper-presentation' ||
                      event.id === 'web-designing' ||
                      event.id === 'short-film' ||
                      event.id === 'solo-dance' ||
                      event.id === 'group-dance'
                        ? 'cursor-pointer'
                        : ''
                    }`}
                  >
                    {(event.id === 'quiz' ||
                      event.id === 'paper-presentation' ||
                     event.id === 'web-designing' ||
                     event.id === 'short-film' ||
                     event.id === 'solo-dance' ||
                     event.id === 'group-dance') && (
                      <Link
                        to={
                          event.id === 'quiz'
                            ? '/quiz-rules'
                            : event.id === 'paper-presentation'
                              ? '/paper-rules'
                            : event.id === 'web-designing'
                              ? '/web-design-rules'
                              : event.id === 'short-film'
                                ? '/film-rules'
                                : event.id === 'solo-dance'
                                  ? '/solo-dance-rules'
                                  : '/group-dance-rules'
                        }
                        aria-label={
                          event.id === 'quiz'
                            ? 'View IQ BLITZ rules'
                            : event.id === 'paper-presentation'
                              ? 'View SLIDECRAFT rules'
                            : event.id === 'web-designing'
                              ? 'View SKETCH2SITE rules'
                              : event.id === 'short-film'
                                ? 'View MINIFLIX rules'
                                : event.id === 'solo-dance'
                                  ? 'View SOLO STORM rules'
                                  : 'View BEAT BLAST rules'
                        }
                        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                      />
                    )}
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/30">
                        <Icon className="event-route-icon h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-primary">
                        {group.title === 'Technical Events' ? 'Technical' : 'Non-Technical'}
                      </span>
                    </div>

                    {event.id === 'quiz' ? (
                      <div className="mb-2">
                        <h3 className="text-xl font-extrabold text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.28)]">
                          IQ BLITZ
                        </h3>
                        <span className="mt-1 block text-xs font-medium text-muted-foreground">
                          Quiz
                        </span>
                      </div>
                    ) : event.id === 'paper-presentation' ? (
                      <div className="mb-2">
                        <h3 className="text-xl font-extrabold text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.28)]">
                          SLIDECRAFT
                        </h3>
                        <span className="mt-1 block text-xs font-medium text-muted-foreground">
                          Paper Presentation
                        </span>
                      </div>
                    ) : event.id === 'web-designing' ? (
                      <div className="mb-2">
                        <h3 className="text-xl font-extrabold text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.28)]">
                          SKETCH2SITE
                        </h3>
                        <span className="mt-1 block text-xs font-medium text-muted-foreground">
                          Web Designing
                        </span>
                      </div>
                    ) : event.id === 'short-film' ? (
                      <div className="mb-2">
                        <h3 className="text-xl font-extrabold text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.28)]">
                          MINIFLIX
                        </h3>
                        <span className="mt-1 block text-xs font-medium text-muted-foreground">
                          Short Film
                        </span>
                      </div>
                    ) : event.id === 'group-dance' ? (
                      <div className="mb-2">
                        <h3 className="text-xl font-extrabold text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.28)]">
                          BEAT BLAST
                        </h3>
                        <span className="mt-1 block text-xs font-medium text-muted-foreground">
                          Group Dance
                        </span>
                      </div>
                    ) : event.id === 'solo-dance' ? (
                      <div className="mb-2">
                        <h3 className="text-xl font-extrabold text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.28)]">
                          SOLO STORM
                        </h3>
                        <span className="mt-1 block text-xs font-medium text-muted-foreground">
                          Solo Dance
                        </span>
                      </div>
                    ) : (
                      <h3 className="mb-2 text-xl font-semibold text-white">{event.title}</h3>
                    )}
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
