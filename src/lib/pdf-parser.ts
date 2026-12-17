import { extractText, getDocumentProxy } from 'unpdf';
import { SEED_CV } from '@/data/seed-cv';
import type { CVContent, ExperienceItemSchema, Language } from '@/lib/schema';
import type { z } from 'zod';

type ExperienceItem = z.infer<typeof ExperienceItemSchema>;

export async function extractTextFromPdfBuffer(buffer: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(buffer);
  const { text } = await extractText(pdf, { mergePages: true });
  return typeof text === 'string' ? text : Array.isArray(text) ? text.join('\n') : '';
}

function splitSections(lines: string[]): Record<string, string[]> {
  const sections: Record<string, string[]> = { header: [] };
  let current = 'header';

  const headingMatchers: Array<[string, RegExp]> = [
    ['experience', /^(experience|pengalaman(\s+kerja)?)$/i],
    ['education', /^(education|pendidikan)$/i],
    ['publications', /^(research\s*&\s*publication(s)?|publikasi|riset\s*&\s*publikasi)$/i],
    ['competencies', /^(keahlian\s*&\s*kompetensi|skills\s*&\s*competencies|competencies|skills)$/i],
  ];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const matched = headingMatchers.find(([, rx]) => rx.test(line));
    if (matched) {
      current = matched[0];
      if (!sections[current]) sections[current] = [];
      continue;
    }

    if (!sections[current]) sections[current] = [];
    sections[current].push(line);
  }

  return sections;
}

function parseExperiences(lines: string[] | undefined): ExperienceItem[] {
  if (!lines || lines.length === 0) return [];

  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;
  const periodRegex = /(\d{4}|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|january|february|march|may|june|july|august|october|december).*-.*(\d{4}|sekarang|present)/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('•') || line.startsWith('-')) {
      const bullet = line.replace(/^[•-]\s*/, '').trim();
      if (current && bullet) {
        current.bullets.push(bullet);
      }
      continue;
    }

    // Look ahead for a period line to detect a new experience block
    const next1 = lines[i + 1] ?? '';
    const next2 = lines[i + 2] ?? '';
    if (periodRegex.test(next2)) {
      if (current && current.bullets.length > 0) items.push(current);
      const location = lines[i + 3] && !lines[i + 3].startsWith('•') ? lines[i + 3] : 'Indonesia';
      current = {
        company: line,
        role: next1,
        period: next2,
        location,
        bullets: [],
      };
      i += lines[i + 3] && !lines[i + 3].startsWith('•') ? 3 : 2;
      continue;
    }

    if (current && current.bullets.length > 0) {
      current.bullets[current.bullets.length - 1] += ` ${line}`;
    }
  }

  if (current && current.bullets.length > 0) {
    items.push(current);
  }

  return items;
}

export function parseCvText(rawText: string, lang: Language): CVContent {
  const fallback = SEED_CV[lang];
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = rawText.match(/(?:\+62|08)\d[\d\s-]{7,15}/);

  const sections = splitSections(lines);
  const parsedExperiences = parseExperiences(sections.experience);

  const firstHeaderLine = sections.header.find(
    (l) => !l.includes('@') && !/(?:\+62|08)\d/.test(l) && l.length >= 3 && l.length <= 60
  );

  return {
    profile: {
      ...fallback.profile,
      name: firstHeaderLine ? firstHeaderLine.toUpperCase() : fallback.profile.name,
      email: emailMatch ? emailMatch[0] : fallback.profile.email,
      phone: phoneMatch ? phoneMatch[0].trim() : fallback.profile.phone,
    },
    experiences: parsedExperiences.length > 0 ? parsedExperiences : fallback.experiences,
    educations: fallback.educations,
    publications: fallback.publications,
    competencies: fallback.competencies,
  };
}
