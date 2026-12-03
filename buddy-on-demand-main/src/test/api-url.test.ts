import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiUrl } from '@/lib/backend-api';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('apiUrl', () => {
  it('keeps API paths same-origin when no API base URL is configured', () => {
    vi.stubEnv('VITE_API_BASE_URL', '');

    expect(apiUrl('/api/registrations')).toBe('/api/registrations');
  });

  it('joins API paths to the configured backend URL without duplicate slashes', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://mirror-api.example.com/');

    expect(apiUrl('/api/registrations')).toBe('https://mirror-api.example.com/api/registrations');
  });
});
