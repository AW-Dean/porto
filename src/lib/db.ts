import { createClient, type Client } from '@libsql/client';
import { SEED_CV } from '@/data/seed-cv';
import { CVContentSchema, type CVContent, type Language } from '@/lib/schema';

export interface CVResponse {
  id: CVContent;
  en: CVContent;
  dbConnected: boolean;
  updatedAt: {
    id?: string;
    en?: string;
  };
}

let cachedClient: Client | null = null;
let cachedUrl: string | undefined;

export function resetDbClientForTests(): void {
  cachedClient = null;
  cachedUrl = undefined;
}

function getClient(): Client | null {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  if (!url) {
    return null;
  }

  if (cachedClient && cachedUrl === url) {
    return cachedClient;
  }

  cachedClient = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
  });
  cachedUrl = url;
  return cachedClient;
}

async function ensureSchema(client: Client): Promise<void> {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS cv_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lang TEXT NOT NULL CHECK (lang IN ('id', 'en')),
      data TEXT NOT NULL,
      source_filename TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    )
  `);
  await client.execute(`
    CREATE INDEX IF NOT EXISTS idx_cv_documents_lang_active
      ON cv_documents (lang, is_active)
  `);
}

export async function getActiveCVs(): Promise<CVResponse> {
  const client = getClient();
  if (!client) {
    return {
      id: SEED_CV.id,
      en: SEED_CV.en,
      dbConnected: false,
      updatedAt: {},
    };
  }

  try {
    await ensureSchema(client);

    const result = await client.execute(
      `SELECT lang, data, updated_at FROM cv_documents WHERE is_active = 1`
    );

    const byLang: Partial<Record<Language, { data: CVContent; updatedAt: string }>> = {};

    for (const row of result.rows) {
      const lang = row.lang as Language;
      if (lang !== 'id' && lang !== 'en') continue;
      const parsed = CVContentSchema.safeParse(JSON.parse(String(row.data)));
      if (parsed.success) {
        byLang[lang] = {
          data: parsed.data,
          updatedAt: String(row.updated_at),
        };
      }
    }

    const languages: Language[] = ['id', 'en'];
    for (const lang of languages) {
      if (!byLang[lang]) {
        const now = new Date().toISOString();
        await client.execute({
          sql: `INSERT INTO cv_documents (lang, data, source_filename, is_active, updated_at) VALUES (?, ?, ?, 1, ?)`,
          args: [lang, JSON.stringify(SEED_CV[lang]), 'seed-cv.ts', now],
        });
        byLang[lang] = { data: SEED_CV[lang], updatedAt: now };
      }
    }

    return {
      id: byLang.id!.data,
      en: byLang.en!.data,
      dbConnected: true,
      updatedAt: {
        id: byLang.id?.updatedAt,
        en: byLang.en?.updatedAt,
      },
    };
  } catch (error) {
    console.error('Turso DB read failed, falling back to seed data:', error);
    return {
      id: SEED_CV.id,
      en: SEED_CV.en,
      dbConnected: false,
      updatedAt: {},
    };
  }
}

export async function publishCV(
  lang: Language,
  content: CVContent,
  sourceFilename?: string
): Promise<{ updatedAt: string }> {
  const client = getClient();
  if (!client) {
    throw new Error('TURSO_DATABASE_URL is not configured');
  }

  const validated = CVContentSchema.parse(content);
  await ensureSchema(client);

  const now = new Date().toISOString();
  const tx = await client.transaction('write');
  try {
    await tx.execute({
      sql: `UPDATE cv_documents SET is_active = 0 WHERE lang = ? AND is_active = 1`,
      args: [lang],
    });
    await tx.execute({
      sql: `INSERT INTO cv_documents (lang, data, source_filename, is_active, updated_at) VALUES (?, ?, ?, 1, ?)`,
      args: [lang, JSON.stringify(validated), sourceFilename ?? null, now],
    });
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }

  return { updatedAt: now };
}
