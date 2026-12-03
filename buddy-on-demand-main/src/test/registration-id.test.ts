import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../server/src/models/Counter.js', () => ({
  default: {
    findOneAndUpdate: vi.fn(),
  },
}));

import Counter from '../../server/src/models/Counter.js';
import { generateRegistrationId } from '../../server/src/services/registrationService.js';

describe('registration ID generation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('atomically starts new or stale counters at 1001', async () => {
    vi.mocked(Counter.findOneAndUpdate).mockResolvedValue({ sequence: 1001 } as never);

    await expect(generateRegistrationId()).resolves.toBe('MIRROR-2K27-1001');

    expect(Counter.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: 'registration' },
      [
        {
          $set: {
            sequence: {
              $add: [
                { $max: [{ $ifNull: ['$sequence', 1000] }, 1000] },
                1,
              ],
            },
          },
        },
      ],
      { new: true, upsert: true, updatePipeline: true },
    );
  });
});
