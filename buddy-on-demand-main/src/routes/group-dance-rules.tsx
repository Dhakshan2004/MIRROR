import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Music2 } from 'lucide-react';
import { useEffect } from 'react';

export const Route = createFileRoute('/group-dance-rules')({
  component: GroupDanceRulesPage,
});

const rules = [
  'Participants have 3-5 minutes to perform and are encouraged to include creative concepts.',
  'A maximum of 7 participants are allowed in a team.',
  'Boys and girls must not dance together. If they do, the team will be disqualified.',
  'Dance should not contain any embarrassing sequence or fire-related accessories.',
  'Wearing a proper dress code is strongly encouraged. Participants must present with proper dress code.',
  'Adding a theme in the dance is encouraged.',
];

function GroupDanceRulesPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <article className="relative overflow-hidden rounded-[2rem] border border-violet-500/80 bg-[#090510] p-5 shadow-[0_0_40px_rgba(147,51,234,0.18)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_12%,rgba(126,34,206,0.25),transparent_35%),radial-gradient(ellipse_at_85%_82%,rgba(217,70,239,0.16),transparent_38%)]"
        />
        <div className="relative z-10">
          <Link
            to="/events"
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-200 transition hover:border-violet-300 hover:bg-violet-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to events
          </Link>

          <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/50 bg-violet-500/15 text-violet-300">
                <Music2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-300">
                  Group dance
                </p>
                <h1 className="mt-1 text-2xl font-black uppercase tracking-wide text-amber-300 sm:text-3xl">
                  BEAT BLAST
                </h1>
              </div>
            </div>
            <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
              Non-Technical
            </span>
          </header>

          <section aria-labelledby="group-dance-rules-heading">
            <h2
              id="group-dance-rules-heading"
              className="border-b border-violet-500/70 pb-2 text-lg font-extrabold uppercase tracking-[0.12em] text-amber-300 sm:text-xl"
            >
              Rules &amp; Regulations
            </h2>
            <ul className="mt-5 space-y-5 sm:space-y-6">
              {rules.map((rule) => (
                <li
                  key={rule}
                  className="flex gap-4 text-lg leading-relaxed text-foreground sm:gap-5 sm:text-2xl"
                >
                  <span
                    aria-hidden="true"
                    className="mt-3 h-3 w-3 shrink-0 rotate-45 bg-amber-300"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          <Link
            to="/register"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Register
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </div>
  );
}
