import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Server } from 'node:http';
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

const createRegistrationFormData = (registration: unknown) => {
  const boundary = '----mirror-test-boundary';
  const body = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="registration"\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(registration)}\r\n` +
        `--${boundary}\r\nContent-Disposition: form-data; name="paymentScreenshot"; filename="payment.png"\r\nContent-Type: image/png\r\n\r\n`,
    ),
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  return { body, contentType: `multipart/form-data; boundary=${boundary}` };
};

describe('backend API routes', () => {
  let server: Server | undefined;

  const startServer = (app: ReturnType<typeof createApp>): number => {
    const listeningServer = app.listen(0);
    server = listeningServer;
    const address = listeningServer.address();
    if (!address || typeof address === 'string') {
      throw new Error('Test server did not bind to a TCP port.');
    }
    return address.port;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env['ADMIN_ACCESS_CODE'] = 'mirror-admin-secret';
  });

  afterEach(async () => {
    const listeningServer = server;
    if (listeningServer) {
      await new Promise<void>((resolve, reject) => {
        listeningServer.close((error?: Error) => {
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
          code: 'custom',
          message: 'Full name is required.',
          path: ['leadParticipant', 'fullName'],
        },
      ]),
    );
    const app = createApp();
    const port = startServer(app);

    const formData = createRegistrationFormData({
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
    });

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': formData.contentType },
      body: formData.body,
    });

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.message).toBe('Validation failed');
    expect(Array.isArray(body.errors)).toBe(true);
  });

  it('only reports a duplicate UTR when the UTR unique index caused the conflict', async () => {
    vi.mocked(createRegistration).mockRejectedValue(
      Object.assign(new Error('Duplicate key'), {
        code: 11000,
        keyPattern: { registrationId: 1 },
      }),
    );
    const app = createApp();
    const port = startServer(app);
    const formData = createRegistrationFormData({ payment: { utrNumber: '123456789012' } });

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': formData.contentType },
      body: formData.body,
    });

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      success: false,
      message: 'A registration ID conflict occurred. Please retry your submission.',
    });
  });

  it('returns a duplicate UTR conflict when the UTR unique index caused it', async () => {
    vi.mocked(createRegistration).mockRejectedValue(
      Object.assign(new Error('Duplicate key'), {
        code: 11000,
        keyPattern: { 'payment.utrNumber': 1 },
      }),
    );
    const app = createApp();
    const port = startServer(app);
    const formData = createRegistrationFormData({ payment: { utrNumber: '123456789012' } });

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': formData.contentType },
      body: formData.body,
    });

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({
      success: false,
      message: 'A registration already exists for this UTR number.',
    });
  });

  it('keeps numeric MongoDB errors inside the JSON error handler', async () => {
    vi.mocked(createRegistration).mockRejectedValue(
      Object.assign(new Error('Database operation failed'), { code: 11000 }),
    );
    const app = createApp();
    const port = startServer(app);
    const formData = createRegistrationFormData({ payment: { utrNumber: '123456789012' } });

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': formData.contentType },
      body: formData.body,
    });

    expect(response.status).toBe(500);
    expect(response.headers.get('content-type')).toContain('application/json');
    await expect(response.json()).resolves.toMatchObject({
      success: false,
      message: 'Database operation failed',
    });
  });

  it('returns not found for an unmatched participant lookup', async () => {
    const app = createApp();
    const port = startServer(app);

    vi.mocked(findRegistrationByQuery).mockResolvedValue(null);

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations/lookup?query=9876543210`);

    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.message).toBe('Registration not found');
  });

  it('requires admin passcode for admin listing', async () => {
    const app = createApp();
    const port = startServer(app);

    const response = await fetch(`http://127.0.0.1:${port}/api/admin/registrations`);

    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body.success).toBe(false);
    expect(body.message).toBe('Unauthorized');
  });

  it('protects payment screenshot access with the admin passcode', async () => {
    const app = createApp();
    const port = startServer(app);

    const response = await fetch(`http://127.0.0.1:${port}/api/admin/registrations/registration-id/payment-proof`);

    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body.message).toBe('Unauthorized');
  });

  it('does not expose spot registration endpoints', async () => {
    const app = createApp();
    const port = startServer(app);

    const accessResponse = await fetch(`http://127.0.0.1:${port}/api/spot-registration/access`, {
      method: 'POST',
    });
    const submissionResponse = await fetch(`http://127.0.0.1:${port}/api/spot-registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(accessResponse.status).toBe(404);
    expect(submissionResponse.status).toBe(404);
    expect(vi.mocked(createRegistration)).not.toHaveBeenCalled();
  });

  it('accepts a valid registration submission when the service succeeds', async () => {
    const app = createApp();
    const port = startServer(app);

    vi.mocked(createRegistration).mockResolvedValue({
      registrationId: 'MIRROR-2K27-1001',
      status: 'pending',
      ticket: {
        eligible: true,
        reasons: [],
      },
      payment: {
        amount: 150,
        status: 'pending',
      },
    });

    const formData = createRegistrationFormData({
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
    });

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': formData.contentType },
      body: formData.body,
    });

    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.registrationId).toBe('MIRROR-2K27-1001');
    expect(createRegistration).toHaveBeenCalledWith(
      expect.objectContaining({ leadParticipant: expect.objectContaining({ fullName: 'Aarav Sharma' }) }),
      expect.any(Buffer),
      'image/png',
    );
  });

  it('requires a payment screenshot before creating a registration', async () => {
    const app = createApp();
    const port = startServer(app);

    const response = await fetch(`http://127.0.0.1:${port}/api/registrations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '192.0.2.255',
      },
      body: JSON.stringify({}),
    });

    expect(response.status).toBe(400);
    expect(vi.mocked(createRegistration)).not.toHaveBeenCalled();
  });
});
