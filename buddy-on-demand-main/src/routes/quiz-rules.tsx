import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, BrainCircuit } from 'lucide-react';
import { useEffect } from 'react';

export const Route = createFileRoute('/quiz-rules')({
  component: QuizRulesPage,
});

const generalRules = [
  'Each team shall consist of 2 members.',
  'Participants are not allowed to use mobile phones or other electronic instruments during the competition.',
  'Supporters must not give any hints or clues to the competitor.',
  'Replacement of any participant of a team is not allowed after registration.',
  'The quiz will cover advanced technologies in Computer Science, programming-related questions, and a few general knowledge questions.',
  'The decision of the Quiz Master is final and will not be subject to any change.',
];

const rounds = [
  {
    number: '1',
    title: 'Round 1 – MCQ | 30 Questions',
    description:
      'Multiple-choice questions. Based on performance, selected participants qualify for Round 2.',
    theme: 'gold',
  },
  {
    number: '2',
    title: 'Round 2 – Word Hunt | 25 Questions',
    description:
      'Qualified participants from Round 1 take part. Based on performance, selected participants qualify for the Final Round.',
    theme: 'cyan',
  },
  {
    number: '3',
    title: 'Round 3 – Roll Back (Final) | 30 Questions',
    description:
      'Qualified participants from Round 2 compete. The winners are decided based on performance in this round.',
    theme: 'pink',
  },
] as const;

const roundStyles = {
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

function QuizRulesPage() {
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
                <BrainCircuit className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-300">
                  Quiz rules
                </p>
                <h1 className="mt-1 text-3xl font-black uppercase tracking-wide text-amber-300 sm:text-4xl">
                  IQ BLITZ
                </h1>
              </div>
            </div>
            <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
              Technical
            </span>
          </header>

          <section aria-labelledby="general-rules-heading">
            <h2
              id="general-rules-heading"
              className="flex items-center gap-3 text-sm font-extrabold uppercase tracking-[0.24em] text-amber-300 sm:text-base"
            >
              General Rules
              <span className="h-px flex-1 bg-violet-500/70" />
            </h2>
            <ul className="mt-4 space-y-3">
              {generalRules.map((rule) => (
                <li key={rule} className="flex gap-3 text-sm leading-6 text-foreground sm:text-[15px]">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-amber-300"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8" aria-labelledby="round-details-heading">
            <h2
              id="round-details-heading"
              className="flex items-center gap-3 text-sm font-extrabold uppercase tracking-[0.24em] text-amber-300 sm:text-base"
            >
              Round Details
              <span className="h-px flex-1 bg-violet-500/70" />
            </h2>
            <p className="mt-3 text-sm leading-6 text-violet-100/90">
              The quiz competition consists of three exciting rounds:
            </p>

            <ol className="mt-4 space-y-3">
              {rounds.map((round) => {
                const style = roundStyles[round.theme];
                return (
                  <li
                    key={round.number}
                    className={`relative flex gap-3 overflow-hidden rounded-2xl border ${style.border} bg-white/[0.04] p-4 sm:gap-4 sm:p-5`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-3 left-0 w-1 rounded-r-full ${style.accent}`}
                    />
                    <span
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-black ${style.badge}`}
                    >
                      {round.number}
                    </span>
                    <div>
                      <h3 className={`font-extrabold ${style.title}`}>{round.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-white/90">{round.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="mt-8" aria-labelledby="selection-process-heading">
            <h2
              id="selection-process-heading"
              className="flex items-center gap-3 text-sm font-extrabold uppercase tracking-[0.24em] text-amber-300 sm:text-base"
            >
              Selection Process
              <span className="h-px flex-1 bg-violet-500/70" />
            </h2>
            <ol className="mt-4 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-1">
              <li className="rounded-full border border-amber-300/80 bg-amber-300/10 px-4 py-2 text-center text-xs font-extrabold uppercase tracking-[0.16em] text-amber-200">
                Round 1
              </li>
              <li className="flex items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-wider text-white/70 sm:flex-col">
                Shortlisted
                <ArrowRight className="h-4 w-4 rotate-90 text-amber-300 sm:rotate-0" aria-hidden="true" />
              </li>
              <li className="rounded-full border border-cyan-400/80 bg-cyan-400/10 px-4 py-2 text-center text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-200">
                Round 2
              </li>
              <li className="flex items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-wider text-white/70 sm:flex-col">
                Shortlisted
                <ArrowRight className="h-4 w-4 rotate-90 text-cyan-300 sm:rotate-0" aria-hidden="true" />
              </li>
              <li className="rounded-full border border-pink-400/80 bg-pink-400/10 px-4 py-2 text-center text-xs font-extrabold uppercase tracking-[0.16em] text-pink-200">
                Round 3 – Final
              </li>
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
