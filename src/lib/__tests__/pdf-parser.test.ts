import { describe, expect, it } from 'vitest';
import { parseCvText } from '../pdf-parser';

describe('parseCvText', () => {
  it('extracts contact info and section entries from raw CV text', () => {
    const sample = `
ANDEAN PRADANA
pradanaandean@gmail.com | 0857-7000-5015
Experience
Andalan Walet Ekspor
Kepala Departemen IT
Mei 2026 - September 2026
Pasuruan, Indonesia
• Memimpin kebijakan teknologi perusahaan.
Education
Universitas Jember | 2009-2015
Sarjana Komputer (S.Kom)
• Fokus: Algoritma, Analisis Sistem, dan Pemrograman Database.
    `;
    const parsed = parseCvText(sample, 'id');
    expect(parsed.profile.email).toBe('pradanaandean@gmail.com');
    expect(parsed.profile.phone).toContain('0857-7000-5015');
    expect(parsed.experiences.length).toBeGreaterThan(0);
    expect(parsed.experiences[0].company).toBe('Andalan Walet Ekspor');
  });
});
