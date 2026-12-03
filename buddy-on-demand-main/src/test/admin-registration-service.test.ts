import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../server/src/models/Registration.js', () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
  },
}));

import Registration from '../../server/src/models/Registration.js';
import {
  getAdminPaymentProof,
  listAdminRegistrations,
} from '../../server/src/services/adminRegistrationService.js';

describe('admin registration listing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists legacy registrations without payment proof metadata', async () => {
    const legacyRegistration = {
      _id: 'legacy-id',
      registrationId: 'MIRROR-2K27-1001',
      leadParticipant: {
        fullName: 'Test Participant',
        college: 'Test College',
        department: 'Computer Science',
        year: '2nd Year',
        mobile: '9876543210',
      },
      events: [],
      status: 'pending',
      createdAt: new Date('2026-11-17T00:00:00.000Z'),
    };
    const query = {
      sort: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue([legacyRegistration]),
    };

    vi.mocked(Registration.find).mockReturnValue(query as never);

    await expect(listAdminRegistrations({})).resolves.toMatchObject([
      {
        registrationId: 'MIRROR-2K27-1001',
        payment: {
          utrNumber: 'N/A',
          status: 'pending',
          proof: null,
        },
      },
    ]);
  });

  it('returns the original payment screenshot bytes from the hydrated registration', async () => {
    const image = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    const query = {
      select: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue({
        payment: {
          proof: {
            image,
            contentType: 'image/png',
          },
        },
      }),
    };
    vi.mocked(Registration.findById).mockReturnValue(query as never);

    await expect(getAdminPaymentProof('registration-id')).resolves.toEqual({
      image,
      contentType: 'image/png',
    });
    expect(query.select).toHaveBeenCalledWith('+payment.proof.image');
  });
});
