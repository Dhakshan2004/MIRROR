export type RegistrationStatus = 'pending' | 'approved' | 'rejected';

export interface RegistrationEventEntry {
  id: string;
  title: string;
  category: 'technical' | 'non-technical';
  teamName: string;
  member2Name?: string;
  member2Phone?: string;
  members?: string[];
  memberFoodPreferences?: Array<'veg' | 'non-veg'>;
}

export interface RegistrationRecord {
  registration_id: string;
  full_name: string;
  college_name: string;
  department: string;
  year_of_study: string;
  mobile: string;
  email: string;
  food_preference: 'veg' | 'non-veg';
  events: RegistrationEventEntry[];
  utr: string;
  payment_amount: number;
  status: RegistrationStatus;
  verify_token: string;
  created_at: string;
}

const REGISTRATION_STORE_KEY = 'mirror-2k27-registrations';

export function getRegistrations(): RegistrationRecord[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(REGISTRATION_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RegistrationRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRegistrations(registrations: RegistrationRecord[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(REGISTRATION_STORE_KEY, JSON.stringify(registrations));
}

export function generateRegistrationId() {
  const registrations = getRegistrations();
  const ids = registrations
    .map((entry) => Number.parseInt((entry.registration_id.match(/(\d+)$/)?.[1] ?? '0'), 10))
    .filter((value) => Number.isFinite(value));

  const nextNumber = ids.length ? Math.max(...ids) + 1 : 1001;
  return `MIRROR-2K27-${nextNumber}`;
}

export function saveRegistration(record: RegistrationRecord) {
  const registrations = getRegistrations();
  saveRegistrations([...registrations, record]);
}

export function findRegistration(query: string) {
  const normalized = query.trim();
  if (!normalized) return undefined;

  const numericQuery = normalized.replace(/\D/g, '');
  return getRegistrations().find((entry) => {
    const matchesId = entry.registration_id.toLowerCase() === normalized.toLowerCase();
    const matchesMobile = entry.mobile === numericQuery || entry.mobile === normalized;
    return matchesId || matchesMobile;
  });
}

export function buildVerificationReference(registrationId: string, verifyToken: string) {
  return `verify:${registrationId}:${verifyToken.slice(0, 16)}`;
}
