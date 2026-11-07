import {
  Brain,
  Code2,
  FileText,
  Film,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EventDef } from "@/lib/events";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  brain: Brain,
  "file-text": FileText,
  code: Code2,
  film: Film,
  users: Users,
  user: UserRound,
};

/** Showcase event card with hover glow and orange accent border. */
export function EventCard({
  event,
  className,
  action,
}: {
  event: EventDef;
  className?: string;
  action?: React.ReactNode;
}) {
  const Icon = ICONS[event.icon] ?? Brain;

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all duration-300",
        "hover:-translate-y-1 hover:border-primary/60 hover:glow-primary",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
          <Icon className="h-6 w-6" />
        </span>
        <Badge
          variant="outline"
          className={cn(
            "rounded-full border-border text-xs font-medium",
            event.category === "technical"
              ? "text-primary"
              : "text-accent",
          )}
        >
          {event.category === "technical" ? "Technical" : "Non-Technical"}
        </Badge>
      </div>

      <h3 className="mt-5 text-xl font-bold tracking-tight">{event.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {event.description}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <Badge variant="secondary" className="rounded-full text-xs font-medium">
          {event.teamSizeLabel}
        </Badge>
        {action}
      </div>
    </article>
  );
}
