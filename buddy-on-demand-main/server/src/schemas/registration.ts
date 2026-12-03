import { z } from 'zod';
import { EVENT_CATEGORIES, EVENT_RULES, MAX_EVENTS_PER_REGISTRATION } from '../config/events.js';

const createRequiredString = (fieldName: string) =>
  z.string().trim().min(1, `${fieldName} is required.`);

export const mobileSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, 'Mobile number must contain exactly 10 digits.');

export const emailSchema = z
  .string()
  .trim()
  .email('Enter a valid email address.')
  .transform((value) => value.toLowerCase());

export const participantSchema = z.object({
  fullName: createRequiredString('Full name'),
  college: createRequiredString('College'),
  department: createRequiredString('Department'),
  year: createRequiredString('Year'),
  mobile: mobileSchema,
  email: emailSchema,
  foodPreference: z.enum(['veg', 'non-veg']).default('veg'),
});

export const teamMemberSchema = z.object({
  name: createRequiredString('Team member name'),
  role: z.enum(['Lead', 'Member'] as const, {
    message: 'Team member role must be Lead or Member.',
  }),
  foodPreference: z.enum(['veg', 'non-veg']).default('veg'),
});

export const eventSelectionSchema = z
  .object({
    category: z.enum(EVENT_CATEGORIES),
    eventName: createRequiredString('Event name'),
    teamName: createRequiredString('Team name'),
    members: z.array(teamMemberSchema).min(1, 'Each event must include at least one member.'),
  })
  .superRefine((event, ctx) => {
    const rule = EVENT_RULES[event.eventName.toLowerCase().replace(/\s+/g, '-')];

    if (!rule) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['eventName'],
        message: 'Unsupported event name.',
      });
      return;
    }

    if (rule.category !== event.category) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['category'],
        message: `Event category mismatch for ${rule.name}.`,
      });
    }

    if (rule.requiresTeamName && !event.teamName.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['teamName'],
        message: 'Every selected event requires a team name.',
      });
    }

    if (rule.minMembers > event.members.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: `${rule.name} requires at least ${rule.minMembers} member(s).`,
      });
    }

    if (event.members.length > rule.maxMembers) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: `${rule.name} allows a maximum of ${rule.maxMembers} member(s).`,
      });
    }

    const leadMembers = event.members.filter((member) => member.role === 'Lead');

    if (leadMembers.length !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: 'Exactly one team member must have the Lead role.',
      });
    }
  });

export const selectedEventsSchema = z
  .array(eventSelectionSchema)
  .min(1, 'Select at least one event.')
  .max(MAX_EVENTS_PER_REGISTRATION, 'A registration can select a maximum of two events.');

export const paymentUtrSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/\s+/g, ''))
  .refine((value) => /^\d{12}$/.test(value), 'UTR must contain exactly 12 digits.');

export const paymentSchema = z.object({
  amount: z.number().min(0, 'Payment amount must be greater than or equal to zero.').default(150),
  utrNumber: paymentUtrSchema,
  status: z.enum(['pending', 'verified', 'rejected']).default('pending'),
});

export const registrationRequestSchema = z
  .object({
    leadParticipant: participantSchema,
    events: selectedEventsSchema,
    payment: z.object({
      utrNumber: paymentUtrSchema,
    }),
  })
  .superRefine((data, ctx) => {
    for (const event of data.events) {
      const leadMember = event.members.find((member) => member.role === 'Lead');

      if (!leadMember) {
        continue;
      }

      if (leadMember.name !== data.leadParticipant.fullName) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['events'],
          message: `The Lead member name must match leadParticipant.fullName for ${event.eventName}.`,
        });
      }
    }
  });

export const registrationStatusSchema = z.enum(['pending', 'approved', 'rejected']);

export const registrationSchema = z
  .object({
    registrationId: createRequiredString('Registration ID'),
    leadParticipant: participantSchema,
    events: selectedEventsSchema,
    payment: paymentSchema,
    status: registrationStatusSchema.default('pending'),
    approvedAt: z.date().optional(),
    rejectedAt: z.date().optional(),
  })
  .superRefine((data, ctx) => {
    for (const event of data.events) {
      const leadMember = event.members.find((member) => member.role === 'Lead');

      if (!leadMember) {
        continue;
      }

      if (leadMember.name !== data.leadParticipant.fullName) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['events'],
          message: `The Lead member name must match leadParticipant.fullName for ${event.eventName}.`,
        });
      }
    }
  });

export type TeamMemberValue = z.infer<typeof teamMemberSchema>;
export type ParticipantValue = z.infer<typeof participantSchema>;
export type RegistrationEventValue = z.infer<typeof eventSelectionSchema>;
export type PaymentValue = z.infer<typeof paymentSchema>;
export type PublicRegistrationRequestValue = z.infer<typeof registrationRequestSchema>;
export type RegistrationValue = z.infer<typeof registrationSchema>;
