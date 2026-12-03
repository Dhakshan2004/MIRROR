import Registration from '../models/Registration.js';
import type { RegistrationLookupResponse } from '../types/registration.js';

export async function findRegistrationByQuery(query: string): Promise<RegistrationLookupResponse | null> {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    return null;
  }

  const registration = await Registration.findOne({
    $or: [{ registrationId: normalizedQuery }, { 'leadParticipant.mobile': normalizedQuery }],
  }).lean();

  if (!registration) {
    return null;
  }

  return {
    registrationId: registration.registrationId,
    leadParticipant: {
      fullName: registration.leadParticipant.fullName,
      college: registration.leadParticipant.college,
      department: registration.leadParticipant.department,
      year: registration.leadParticipant.year,
      mobile: registration.leadParticipant.mobile,
      foodPreference: registration.leadParticipant.foodPreference,
    },
    events: registration.events,
    status: registration.status,
    payment: {
      status: registration.payment.status,
    },
    createdAt: registration.createdAt,
  };
}
