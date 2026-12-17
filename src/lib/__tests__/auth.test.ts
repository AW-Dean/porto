import { describe, expect, it, beforeEach } from 'vitest';
import { signSessionToken, verifySessionToken, verifyAdminPassword } from '../auth';

describe('Admin auth helpers', () => {
  beforeEach(() => {
    process.env.ADMIN_PASSWORD = 'super-secret-password';
    process.env.ADMIN_SESSION_SECRET = '0123456789abcdef0123456789abcdef';
  });

  it('verifies matching admin password and rejects wrong password', () => {
    expect(verifyAdminPassword('super-secret-password')).toBe(true);
    expect(verifyAdminPassword('wrong-password')).toBe(false);
  });

  it('signs and verifies session tokens and rejects tampered tokens', () => {
    const token = signSessionToken();
    expect(verifySessionToken(token)).toBe(true);
    expect(verifySessionToken(`${token}tampered`)).toBe(false);
    expect(verifySessionToken(undefined)).toBe(false);
  });
});
