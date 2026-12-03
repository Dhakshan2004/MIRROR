export type BackendEventCategory = 'technical' | 'non-technical';

export interface BackendLeadParticipant {
  fullName: string;
  college: string;
  department: string;
  year: string;
  mobile: string;
  email?: string;
  foodPreference?: 'veg' | 'non-veg';
}

export interface BackendLookupEventMember {
  name: string;
  role: 'Lead' | 'Member';
  foodPreference?: 'veg' | 'non-veg';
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

export function apiUrl(path: string): string {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
}

export async function lookupRegistrationViaApi(query: string): Promise<BackendLookupResponse | null> {
  const response = await fetch(apiUrl(`/api/registrations/lookup?query=${encodeURIComponent(query)}`));
  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as BackendApiEnvelope<BackendLookupResponse>;
  return payload.data ?? null;
}
