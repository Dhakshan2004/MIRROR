import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import { z } from 'zod';

vi.mock('../../server/src/services/registrationService.js', () => ({
  createRegistration: vi.fn(),
}));

vi.mock('../../server/src/services/registrationLookupService.js', () => ({
  findRegistrationByQuery: vi.fn(),
}));

import { createApp } from '../../server/src/app.js';
import { createRegistration } from '../../server/src/services/registrationService.js';
import { findRegistrationByQuery } from '../../server/src/services/registrationLookupService.js';

describe('backend API routes', () => {
  let server: ReturnType<typeof createApp> & { close: (cb?: () => void) => void };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_ACCESS_CODE = 'mirror-admin-secret';
  });

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server.close((error?: Error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }
  });

  it('returns validation errors for invalid registration payloads', async () => {
    vi.mocked(createRegistration).mockRejectedValue(
      new z.ZodError([
        {
          code: 'too_small',
          minimum: 1,
          type: 'string',
          inclusive: true,
          exact: false,
          message: 'Full name is required.',
          path: ['leadParticipant', 'fullName'],
        },
      ]),
    );

    const app = createApp();
    server = app.listen(0) as typeof server;
    const { port } = server.address() as AddressInfo;

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadParticipant: {
          fullName: '',
          college: '',
          department: '',
          year: '',
          mobile: '123',
          email: 'bad-email',
        },
        events: [],
        payment: { utrNumber: '123' },
      }),
    });

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.message).toBe('Validation failed');
    expect(Array.isArray(body.errors)).toBe(true);
  });

  it('returns not found for an unmatched participant lookup', async () => {
    const app = createApp();
    server = app.listen(0) as typeof server;
    const { port } = server.address() as AddressInfo;

    vi.mocked(findRegistrationByQuery).mockResolvedValue(null);

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations/lookup?query=9876543210`);

    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.message).toBe('Registration not found');
  });

  it('requires admin passcode for admin listing', async () => {
    const app = createApp();
    server = app.listen(0) as typeof server;
    const { port } = server.address() as AddressInfo;

    const response = await fetch(`http://127.0.0.1:${port}/api/admin/registrations`);

    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.message).toBe('Unauthorized');
  });

  it('accepts a valid registration submission when the service succeeds', async () => {
    const app = createApp();
    server = app.listen(0) as typeof server;
    const { port } = server.address() as AddressInfo;

    vi.mocked(createRegistration).mockResolvedValue({
      registrationId: 'MIRROR-2K26-1001',
      status: 'pending',
      payment: {
        amount: 150,
        status: 'pending',
      },
    });

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadParticipant: {
          fullName: 'Aarav Sharma',
          college: 'SRM University',
          department: 'CSE',
          year: '2nd Year',
          mobile: '9876543210',
          email: 'aarav@example.com',
        },
        events: [
          {
            category: 'technical',
            eventName: 'Quiz',
            teamName: 'Brain Storm',
            members: [{ name: 'Aarav Sharma', role: 'Lead' }],
          },
        ],
        payment: { utrNumber: '123456789012' },
      }),
    });

    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.registrationId).toBe('MIRROR-2K26-1001');
  });
});
