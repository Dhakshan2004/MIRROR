import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Film } from 'lucide-react';
import { useEffect } from 'react';

export const Route = createFileRoute('/film-rules')({
  component: FilmRulesPage,
});

const rules = [
  'The short film should be completed within 4-7 minutes.',
  'Director & Assistant Director should be from the same college (Assistant Director is optional).',
  'The file format should be MP4 only.',
  'The film must not have any embarrassing sequence, gender discrimination, bullying or harming animals.',
  'Short films should be submitted at the registration before the events commence. Late submission will not be accepted.',
];

const evaluationCriteria = ['Creativity', 'Story', 'Acting', 'Visuals & Editing'];

const topics = [
  { number: '1', title: 'Good and Bad Things of AI (Any Field)', theme: 'gold' },
  { number: '2', title: 'Middle Class Family Responsibility', theme: 'cyan' },
  { number: '3', title: 'Reel Life : Real Life', theme: 'pink' },
] as const;

const topicStyles = {
  gold: {
    border: 'border-amber-300',
    accent: 'bg-amber-300',
    badge: 'border-amber-300 bg-amber-300/20 text-amber-300',
    title: 'text-amber-300',
  },
  cyan: {
    border: 'border-cyan-400',
    accent: 'bg-cyan-400',
    badge: 'border-cyan-400 bg-cyan-400/20 text-cyan-300',
    title: 'text-cyan-300',
  },
  pink: {
    border: 'border-pink-400',
    accent: 'bg-pink-400',
    badge: 'border-pink-400 bg-pink-400/20 text-pink-300',
    title: 'text-pink-300',
  },
};

function FilmRulesPage() {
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

          <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-violet-500/70 pb-5">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/50 bg-violet-500/15 text-violet-300">
                <Film className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-300">
                  Short film
                </p>
                <h1 className="mt-1 text-3xl font-black uppercase tracking-wide text-amber-300 sm:text-4xl">
                  MINIFLIX
                </h1>
              </div>
            </div>
            <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
              Non-Technical
            </span>
          </header>

          <section aria-labelledby="film-rules-heading">
            <h2
              id="film-rules-heading"
              className="flex items-center gap-3 text-sm font-extrabold uppercase tracking-[0.24em] text-amber-300 sm:text-base"
            >
              Rules &amp; Regulations
              <span className="h-px flex-1 bg-violet-500/70" />
            </h2>
            <ul className="mt-4 space-y-3">
              {rules.map((rule) => (
                <li
                  key={rule}
                  className="flex gap-3 text-sm leading-6 text-foreground sm:text-[15px]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-amber-300"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-7" aria-labelledby="film-evaluation-heading">
            <h2
              id="film-evaluation-heading"
              className="flex items-center gap-3 text-sm font-extrabold uppercase tracking-[0.24em] text-amber-300 sm:text-base"
            >
              Evaluation Criteria
              <span className="h-px flex-1 bg-violet-500/70" />
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {evaluationCriteria.map((criterion) => (
                <li
                  key={criterion}
                  className="rounded-full border border-violet-400/60 bg-violet-500/20 px-3 py-2 text-center text-xs font-semibold text-foreground sm:text-sm"
                >
                  {criterion}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-7" aria-labelledby="film-topics-heading">
            <h2
              id="film-topics-heading"
              className="flex items-center gap-3 text-sm font-extrabold uppercase tracking-[0.24em] text-amber-300 sm:text-base"
            >
              Topics You Can Choose
              <span className="h-px flex-1 bg-violet-500/70" />
            </h2>
            <ol className="mt-4 space-y-3">
              {topics.map((topic) => {
                const style = topicStyles[topic.theme];
                return (
                  <li
                    key={topic.number}
                    className={`relative flex gap-3 overflow-hidden rounded-2xl border ${style.border} bg-white/[0.04] p-4 sm:gap-4 sm:p-5`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-3 left-0 w-1 rounded-r-full ${style.accent}`}
                    />
                    <span
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black ${style.badge}`}
                    >
                      {topic.number}
                    </span>
                    <h3 className={`self-center font-extrabold ${style.title}`}>{topic.title}</h3>
                  </li>
                );
              })}
            </ol>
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
