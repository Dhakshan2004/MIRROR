import { describe, expect, it } from 'vitest';
import { EVENT_DEFINITIONS, EVENT_RULES, MAX_EVENTS_PER_REGISTRATION } from '../../server/src/config/events.js';
import { eventSelectionSchema, participantSchema, paymentUtrSchema, registrationSchema } from '../../server/src/schemas/registration.js';
import { calculateRegistrationAmount } from '../../server/src/services/registrationPricing.js';
import Admin from '../../server/src/models/Admin.js';
import Registration from '../../server/src/models/Registration.js';

describe('Phase 2 backend validation layer', () => {
  it('defines all required event configurations and category names', () => {
    expect(EVENT_DEFINITIONS.map((event) => event.name)).toEqual([
      'Quiz',
      'Paper Presentation',
      'Web Designing',
      'Short Film',
      'Group Dance',
      'Solo Dance',
    ]);
    expect(MAX_EVENTS_PER_REGISTRATION).toBe(2);
    expect(EVENT_RULES['solo-dance']?.maxMembers).toBe(1);
    expect(EVENT_RULES['quiz']?.maxMembers).toBe(2);
    expect(EVENT_RULES['group-dance']?.maxMembers).toBe(7);
    expect(EVENT_RULES['group-dance']?.category).toBe('non-technical');
  });

  it('charges once for each unique participant across event rosters', () => {
    expect(calculateRegistrationAmount([{ members: [{ name: 'Alice' }] }])).toBe(150);
    expect(calculateRegistrationAmount([{ members: [{ name: 'Alice' }, { name: 'Bob' }] }])).toBe(300);
    expect(calculateRegistrationAmount([
      { members: [{ name: 'Alice' }, { name: 'Bob' }] },
      { members: [{ name: ' Alice ' }, { name: 'Clark' }] },
    ])).toBe(450);
    expect(calculateRegistrationAmount([
      { members: [{ name: 'Alice' }, { name: 'Bob' }] },
      { members: [{ name: 'ALICE' }, { name: ' bob ' }] },
    ])).toBe(300);
  });

  it('accepts valid registration payloads with one lead and payment data', () => {
    const participant = participantSchema.parse({
      fullName: 'Aarav Sharma',
      college: 'SRM University',
      department: 'CSE',
      year: '2nd Year',
      mobile: '9876543210',
      email: 'AARAV@EXAMPLE.COM',
    });

    expect(participant.email).toBe('aarav@example.com');

    const payload = registrationSchema.parse({
      registrationId: 'MIRROR-2K27-1001',
      leadParticipant: participant,
      events: [
        {
          category: 'technical',
          eventName: 'Quiz',
          teamName: 'Brain Storm',
          members: [{ name: 'Aarav Sharma', role: 'Lead' }],
        },
      ],
      payment: {
        amount: 150,
        utrNumber: '123456789012',
        status: 'pending',
      },
      status: 'pending',
    });

    const firstMember = payload.events[0]?.members[0];
    expect(firstMember).toBeDefined();
    expect(firstMember?.name).toBe('Aarav Sharma');
  });

  it('rejects invalid event selections and invalid payment UTR values', () => {
    expect(() => eventSelectionSchema.parse({
      category: 'technical',
      eventName: 'Quiz',
      teamName: 'Brain Storm',
      members: [],
    })).toThrow();

    expect(() => eventSelectionSchema.parse({
      category: 'non-technical',
      eventName: 'Solo Dance',
      teamName: 'Solo Team',
      members: [{ name: 'Aarav Sharma', role: 'Lead' }, { name: 'Other', role: 'Member' }],
    })).toThrow();

    expect(() => eventSelectionSchema.parse({
      category: 'technical',
      eventName: 'Quiz',
      teamName: 'Brain Storm',
      members: [
        { name: 'Aarav Sharma', role: 'Lead' },
        { name: 'Member 2', role: 'Member' },
        { name: 'Member 3', role: 'Member' },
      ],
    })).toThrow();

    expect(eventSelectionSchema.parse({
      category: 'non-technical',
      eventName: 'Group Dance',
      teamName: 'Dance Crew',
      members: [
        { name: 'Aarav Sharma', role: 'Lead' },
        ...Array.from({ length: 6 }, (_, index) => ({ name: `Member ${index + 2}`, role: 'Member' as const })),
      ],
    }).members).toHaveLength(7);

    expect(() => eventSelectionSchema.parse({
      category: 'non-technical',
      eventName: 'Group Dance',
      teamName: 'Dance Crew',
      members: [
        { name: 'Aarav Sharma', role: 'Lead' },
        ...Array.from({ length: 7 }, (_, index) => ({ name: `Member ${index + 2}`, role: 'Member' as const })),
      ],
    })).toThrow();

    expect(() => paymentUtrSchema.parse('12345')).toThrow();
  });

  it('exposes the required MongoDB indexes', () => {
    const registrationIndexes = Registration.schema.indexes().map((index) => JSON.stringify(index));
    const adminIndexes = Admin.schema.indexes().map((index) => JSON.stringify(index));

    expect(registrationIndexes.some((item) => item.includes('registrationId'))).toBe(true);
    expect(registrationIndexes.some((item) => item.includes('leadParticipant.mobile'))).toBe(true);
    expect(registrationIndexes.some((item) => item.includes('leadParticipant.email'))).toBe(true);
    expect(registrationIndexes.some((item) => item.includes('payment.utrNumber'))).toBe(true);
    expect(adminIndexes.some((item) => item.includes('email'))).toBe(true);
  });
});
