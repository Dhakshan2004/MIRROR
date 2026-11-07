export const EVENT_CATEGORIES = ['technical', 'non-technical'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface EventRule {
  name: string;
  category: EventCategory;
  minMembers: number;
  maxMembers: number | null;
  requiresTeamName: boolean;
}

export const MAX_EVENTS_PER_REGISTRATION = 2;

export const EVENT_RULES: Record<string, EventRule> = {
  quiz: {
    name: 'Quiz',
    category: 'technical',
    minMembers: 1,
    maxMembers: null,
    requiresTeamName: true,
  },
  'paper-presentation': {
    name: 'Paper Presentation',
    category: 'technical',
    minMembers: 1,
    maxMembers: null,
    requiresTeamName: true,
  },
  'web-designing': {
    name: 'Web Designing',
    category: 'technical',
    minMembers: 1,
    maxMembers: null,
    requiresTeamName: true,
  },
  'short-film': {
    name: 'Short Film',
    category: 'non-technical',
    minMembers: 1,
    maxMembers: null,
    requiresTeamName: true,
  },
  'group-dance': {
    name: 'Group Dance',
    category: 'non-technical',
    minMembers: 1,
    maxMembers: null,
    requiresTeamName: true,
  },
  'solo-dance': {
    name: 'Solo Dance',
    category: 'non-technical',
    minMembers: 1,
    maxMembers: 1,
    requiresTeamName: true,
  },
};

export const EVENT_DEFINITIONS = Object.entries(EVENT_RULES).map(([key, rule]) => ({
  key,
  ...rule,
}));

export const TECHNICAL_EVENTS = EVENT_DEFINITIONS.filter((event) => event.category === 'technical');
export const NON_TECHNICAL_EVENTS = EVENT_DEFINITIONS.filter((event) => event.category === 'non-technical');

export const getEventRule = (eventName: string): EventRule | undefined => EVENT_RULES[eventName];
