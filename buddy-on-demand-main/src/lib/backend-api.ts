export type BackendEventCategory = 'technical' | 'non-technical';

export interface BackendLeadParticipant {
  fullName: string;
  college: string;
  department: string;
  year: string;
  mobile: string;
  email?: string;
}

export interface BackendLookupEventMember {
  name: string;
  role: 'Lead' | 'Member';
}

export interface BackendLookupEvent {
  category: BackendEventCategory;
  eventName: string;
  teamName: string;
  members: BackendLookupEventMember[];
}

export interface BackendLookupResponse {
  registrationId: string;
  leadParticipant: BackendLeadParticipant;
  events: BackendLookupEvent[];
  status: 'pending' | 'approved' | 'rejected';
  payment: {
    status: 'pending' | 'verified' | 'rejected';
  };
  createdAt: string;
}

export interface BackendApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: Array<{ path: string; message: string }>;
}

export async function lookupRegistrationViaApi(query: string): Promise<BackendLookupResponse | null> {
  const response = await fetch(`/api/registrations/lookup?query=${encodeURIComponent(query)}`);
  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as BackendApiEnvelope<BackendLookupResponse>;
  return payload.data ?? null;
}
