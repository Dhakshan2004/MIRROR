import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('admin passcode middleware', () => {
  beforeEach(() => {
    vi.resetModules();
    delete process.env.ADMIN_ACCESS_CODE;
  });

  it('allows a matching admin passcode header', async () => {
    process.env.ADMIN_ACCESS_CODE = 'mirror-admin-secret';

    const { requireAdminAccess } = await import('../../server/src/middleware/adminAuth.js');

    const req = {
      headers: {
        'x-admin-passcode': 'mirror-admin-secret',
      },
    } as any;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as any;
    const next = vi.fn();

    requireAdminAccess(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('rejects an invalid admin passcode header', async () => {
    process.env.ADMIN_ACCESS_CODE = 'mirror-admin-secret';

    const { requireAdminAccess } = await import('../../server/src/middleware/adminAuth.js');

    const req = {
      headers: {
        'x-admin-passcode': 'wrong-secret',
      },
    } as any;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as any;
    const next = vi.fn();

    requireAdminAccess(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
