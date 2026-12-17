import { describe, expect, it } from 'vitest';
import { CVContentSchema } from '../schema';
import { SEED_CV } from '@/data/seed-cv';

describe('CVContentSchema & SEED_CV', () => {
  it('validates both Indonesian and English seed CV data', () => {
    expect(CVContentSchema.safeParse(SEED_CV.id).success).toBe(true);
    expect(CVContentSchema.safeParse(SEED_CV.en).success).toBe(true);
  });

  it('rejects CV data missing required profile fields', () => {
    const invalid = { ...SEED_CV.id, profile: { name: '' } };
    expect(CVContentSchema.safeParse(invalid).success).toBe(false);
  });
});
