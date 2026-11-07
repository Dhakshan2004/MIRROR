import Counter from '../models/Counter.js';
import Registration from '../models/Registration.js';
import { registrationRequestSchema } from '../schemas/registration.js';
import type { RegistrationRequest, RegistrationSubmissionResponse } from '../types/registration.js';

const REGISTRATION_COUNTER_ID = 'registration';

async function generateRegistrationId(): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { _id: REGISTRATION_COUNTER_ID },
    { $inc: { sequence: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true },
  );

  const nextSequence = counter?.sequence ?? 1001;
  return `MIRROR-2K26-${nextSequence}`;
}

export async function createRegistration(input: unknown): Promise<RegistrationSubmissionResponse> {
  const parsedInput = registrationRequestSchema.parse(input) as RegistrationRequest;

  const registrationId = await generateRegistrationId();

  const registration = await Registration.create({
    registrationId,
    leadParticipant: {
      ...parsedInput.leadParticipant,
      fullName: parsedInput.leadParticipant.fullName.trim(),
      college: parsedInput.leadParticipant.college.trim(),
      department: parsedInput.leadParticipant.department.trim(),
      year: parsedInput.leadParticipant.year.trim(),
      mobile: parsedInput.leadParticipant.mobile.trim(),
      email: parsedInput.leadParticipant.email.trim().toLowerCase(),
    },
    events: parsedInput.events.map((event) => ({
      category: event.category,
      eventName: event.eventName.trim(),
      teamName: event.teamName.trim(),
      members: event.members.map((member) => ({
        name: member.name.trim(),
        role: member.role,
      })),
    })),
    payment: {
      amount: 150,
      utrNumber: parsedInput.payment.utrNumber,
      status: 'pending',
    },
    status: 'pending',
  });

  return {
    registrationId: registration.registrationId,
    status: registration.status,
    payment: {
      amount: registration.payment.amount,
      status: registration.payment.status,
    },
  };
}
