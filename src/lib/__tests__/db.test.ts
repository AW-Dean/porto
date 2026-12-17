import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { getActiveCVs, publishCV, resetDbClientForTests } from '../db';
import { SEED_CV } from '@/data/seed-cv';

describe('Turso DB repository', () => {
  beforeEach(() => {
    process.env.TURSO_DATABASE_URL = 'file::memory:?cache=shared';
    delete process.env.TURSO_AUTH_TOKEN;
    resetDbClientForTests();
  });

  afterEach(() => {
    delete process.env.TURSO_DATABASE_URL;
    resetDbClientForTests();
  });

  it('auto-seeds id and en CV documents on first read', async () => {
    const res = await getActiveCVs();
    expect(res.dbConnected).toBe(true);
    expect(res.id.profile.name).toBe('ANDEAN PRADANA');
    expect(res.en.profile.name).toBe('ANDEAN PRADANA');
  });

  it('publishes a new CV version and archives the previous active row', async () => {
    await getActiveCVs();
    const updated = {
      ...SEED_CV.en,
      profile: { ...SEED_CV.en.profile, title: 'Principal Data & Backend Architect' },
    };
    await publishCV('en', updated, 'cv-en-v2.pdf');
    const res = await getActiveCVs();
    expect(res.en.profile.title).toBe('Principal Data & Backend Architect');
  });
});
