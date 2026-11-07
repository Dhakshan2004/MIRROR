export type EventCategory = 'technical' | 'non-technical';
export type RegistrationStatus = 'pending' | 'approved' | 'rejected';
export type PaymentStatus = 'pending' | 'verified' | 'rejected';
export type TeamRole = 'Lead' | 'Member';

export interface Participant {
  fullName: string;
  college: string;
  department: string;
  year: string;
  mobile: string;
  email: string;
}

export interface TeamMember {
  name: string;
  role: TeamRole;
}

export interface RegistrationEvent {
  category: EventCategory;
  eventName: string;
  teamName: string;
  members: TeamMember[];
}

export interface Payment {
  amount: number;
  utrNumber: string;
  status: PaymentStatus;
}

export interface RegistrationRequest {
  leadParticipant: Participant;
  events: RegistrationEvent[];
  payment: {
    utrNumber: string;
  };
}

export interface RegistrationSubmissionResponse {
  registrationId: string;
  status: RegistrationStatus;
  payment: {
    amount: number;
    status: PaymentStatus;
  };
}

export interface RegistrationLookupResponse {
  registrationId: string;
  leadParticipant: {
    fullName: string;
    college: string;
    department: string;
    year: string;
    mobile: string;
  };
  events: RegistrationEvent[];
  status: RegistrationStatus;
  payment: {
    status: PaymentStatus;
  };
  createdAt: Date;
}

export interface Registration {
  registrationId: string;
  leadParticipant: Participant;
  events: RegistrationEvent[];
  payment: Payment;
  status: RegistrationStatus;
  approvedAt?: Date;
  rejectedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Admin {
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'super_admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface Counter {
  _id: string;
  sequence: number;
}
