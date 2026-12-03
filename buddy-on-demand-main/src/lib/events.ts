export type EventCategory = "technical" | "non-technical";

/** How the registration form collects team details for an event. */
export type TeamMode = "pair" | "flexible" | "solo";

export interface EventDef {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  teamSizeLabel: string;
  maxMembers: number;
  teamMode: TeamMode;
  icon: string;
}

export const EVENTS: EventDef[] = [
  {
    id: "quiz",
    title: "Quiz",
    category: "technical",
    description:
      "A battle of brains across computing, science and general technology. Rapid-fire rounds, logics and buzzer finishes.",
    teamSizeLabel: "1–2 members",
    maxMembers: 2,
    teamMode: "pair",
    icon: "brain",
  },
  {
    id: "paper-presentation",
    title: "Paper Presentation",
    category: "technical",
    description:
      "Present your research and ideas to an expert panel. Judged on content, clarity, delivery and innovation.",
    teamSizeLabel: "1–2 members",
    maxMembers: 2,
    teamMode: "pair",
    icon: "file-text",
  },
  {
    id: "web-designing",
    title: "Web Designing",
    category: "technical",
    description:
      "Design and build a website against the clock. Creativity, usability and clean code take the podium.",
    teamSizeLabel: "1–2 members",
    maxMembers: 2,
    teamMode: "pair",
    icon: "code",
  },
  {
    id: "short-film",
    title: "Short Film",
    category: "non-technical",
    description:
      "Tell a story that stays with the audience. Screen your short film and compete on screenplay, direction and impact.",
    teamSizeLabel: "1–2 members",
    maxMembers: 2,
    teamMode: "flexible",
    icon: "film",
  },
  {
    id: "group-dance",
    title: "Group Dance",
    category: "non-technical",
    description:
      "Sync, energy and stage presence. Bring your crew and light up the floor with your best performance.",
    teamSizeLabel: "2–7 members",
    maxMembers: 7,
    teamMode: "flexible",
    icon: "users",
  },
  {
    id: "solo-dance",
    title: "Solo Dance",
    category: "non-technical",
    description:
      "One performer, one spotlight. Own the stage with your solo routine and steal the show.",
    teamSizeLabel: "1 member",
    maxMembers: 1,
    teamMode: "solo",
    icon: "user",
  },
];

export const TECHNICAL_EVENTS = EVENTS.filter((e) => e.category === "technical");
export const NON_TECHNICAL_EVENTS = EVENTS.filter((e) => e.category === "non-technical");
export const MAX_EVENTS_PER_PARTICIPANT = 2;
export const REGISTRATION_FEE_INR = 150;

export function getEvent(id: string): EventDef | undefined {
  return EVENTS.find((e) => e.id === id);
}
