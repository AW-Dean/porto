# Bilingual Web CV & Turso DB Admin (Cyber Data Matrix) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a modern, bilingual (`id` / `en`) single-page Web CV for Andean Pradana with a Cyber Data Matrix + Glassmorphism theme, backed by Turso DB (`@libsql/client`), A4 print support, and a password-protected `/admin` portal for uploading Indonesian and English PDF CVs.

**Architecture:** Single Next.js (App Router) + TypeScript + Tailwind CSS application at `/Users/andean/Dev/vercel`. Public `/` is a Server Component that loads active `id` and `en` `CVContent` JSON documents from Turso `cv_documents` (falling back gracefully to `seed-cv.ts` if Turso is not yet configured). Protected `/admin` authenticates via HMAC-SHA256 signed HTTP-only cookies, parses uploaded PDFs via `unpdf` into editable form state, validates with Zod, and publishes new versions to Turso.

**Tech Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, `@libsql/client` (Turso), `zod`, `unpdf`, `lucide-react`, `vitest`.

## Global Constraints

- Workspace root: `/Users/andean/Dev/vercel` (zero-config Vercel deployment).
- Languages: `id` (Indonesian) and `en` (English) stored as separate active rows in `cv_documents`.
- Theme: Cyber Data Matrix + Glassmorphism (dark obsidian `#050a0e` default with emerald/cyan accents, light frosted glass mode, and `@media print` A4 black-on-white rules).
- Security: `PUT /api/cv` and `POST /api/cv/parse` must return `401 Unauthorized` without a valid signed session cookie; `.env.local` must never be committed.
- Verification: `npx vitest run`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` must pass.

---

### Task 1: Project Scaffolding & Dependencies

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.env.example`, `.gitignore`
- Preserve: `docs/superpowers/specs/2026-12-17-vercel-turso-cv-design.md`, `docs/superpowers/plans/2026-12-17-vercel-turso-cv.md`

**Interfaces:**
- Produces: Configured Next.js App Router + TypeScript + Tailwind CSS + Vitest project with `@libsql/client`, `zod`, `unpdf`, and `lucide-react` installed.

- [ ] **Step 1: Scaffold Next.js App Router project in `/Users/andean/Dev/vercel`**

Run:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
```
Expected: Next.js files created in `/Users/andean/Dev/vercel` without overwriting `docs/`.

- [ ] **Step 2: Install runtime and test dependencies**

Run:
```bash
npm install @libsql/client zod unpdf lucide-react && npm install -D vitest @vitejs/plugin-react
```
Expected: Packages added to `package.json` and `node_modules`.

- [ ] **Step 3: Configure `vitest.config.ts` and `.env.example`**

Create `vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

Create `.env.example`:
```env
TURSO_DATABASE_URL=libsql://your-db-name.turso.io
TURSO_AUTH_TOKEN=your-turso-auth-token
ADMIN_PASSWORD=change-me-strong-password
ADMIN_SESSION_SECRET=change-me-32-char-random-secret
```

- [ ] **Step 4: Add `"test": "vitest run"` script to `package.json` and verify Vitest runs**

Run: `npx vitest run`
Expected: Vitest runs cleanly (0 test files yet, or exit 0 with `--passWithNoTests`).

- [ ] **Step 5: Commit scaffolding**

```bash
git add package.json package-lock.json tsconfig.json next.config.ts vitest.config.ts .env.example .gitignore src/
git commit -m "chore: scaffold Next.js App Router with Turso, Zod, unpdf, and Vitest"
```

---

### Task 2: CV Data Schema (`src/lib/schema.ts`) & Bilingual Seed Data (`src/data/seed-cv.ts`)

**Files:**
- Create: `src/lib/schema.ts`
- Create: `src/data/seed-cv.ts`
- Test: `src/lib/__tests__/schema.test.ts`

**Interfaces:**
- Produces:
  - `export type Language = 'id' | 'en'`
  - `export const CVContentSchema: z.ZodObject<...>`
  - `export type CVContent = z.infer<typeof CVContentSchema>`
  - `export const SEED_CV: Record<Language, CVContent>`

- [ ] **Step 1: Write the failing test**

Create `src/lib/__tests__/schema.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/__tests__/schema.test.ts`
Expected: FAIL with module not found (`../schema`).

- [ ] **Step 3: Implement `src/lib/schema.ts` and `src/data/seed-cv.ts`**

Create `src/lib/schema.ts`:
```ts
import { z } from 'zod';

export type Language = 'id' | 'en';

export const SummaryItemSchema = z.object({
  label: z.string().min(1),
  text: z.string().min(1),
});

export const ExperienceItemSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  period: z.string().min(1),
  location: z.string().min(1),
  bullets: z.array(z.string().min(1)).min(1),
});

export const EducationItemSchema = z.object({
  institution: z.string().min(1),
  period: z.string().min(1),
  degree: z.string().min(1),
  focus: z.string().min(1),
});

export const PublicationItemSchema = z.object({
  publisher: z.string().min(1),
  year: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
});

export const CompetencyItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
});

export const CVContentSchema = z.object({
  profile: z.object({
    name: z.string().min(1),
    title: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(1),
    location: z.string().optional(),
    summaries: z.array(SummaryItemSchema).min(1),
  }),
  experiences: z.array(ExperienceItemSchema),
  educations: z.array(EducationItemSchema),
  publications: z.array(PublicationItemSchema),
  competencies: z.array(CompetencyItemSchema),
});

export type CVContent = z.infer<typeof CVContentSchema>;
```

Create `src/data/seed-cv.ts` with Andean Pradana's full Indonesian (`id`) and English (`en`) CV content from the uploaded PDF (covering Profile, 5 Experiences, 2 Educations, 4 Research & Publications, and 4 Competencies).

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/__tests__/schema.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/lib/schema.ts src/data/seed-cv.ts src/lib/__tests__/schema.test.ts
git commit -m "feat: add CVContent Zod schema and bilingual seed data"
```

---

### Task 3: Turso DB Client & Auto-Seeding Repository (`src/lib/db.ts`)

**Files:**
- Create: `src/lib/db.ts`
- Test: `src/lib/__tests__/db.test.ts`

**Interfaces:**
- Consumes: `CVContent`, `CVContentSchema`, `Language` from `@/lib/schema`, `SEED_CV` from `@/data/seed-cv`
- Produces:
  - `export interface CVResponse { id: CVContent; en: CVContent; dbConnected: boolean; updatedAt: { id?: string; en?: string } }`
  - `export async function getActiveCVs(): Promise<CVResponse>`
  - `export async function publishCV(lang: Language, content: CVContent, sourceFilename?: string): Promise<{ updatedAt: string }>`

- [ ] **Step 1: Write the failing test**

Create `src/lib/__tests__/db.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/__tests__/db.test.ts`
Expected: FAIL with module not found (`../db`).

- [ ] **Step 3: Implement `src/lib/db.ts`**

Create `src/lib/db.ts` using `createClient` from `@libsql/client`:
- `getClient()` returns `null` if `TURSO_DATABASE_URL` is not set (falling back gracefully in `getActiveCVs()` with `dbConnected: false`).
- `ensureSchema(client)` creates `cv_documents` and `idx_cv_documents_lang_active` if not exists.
- `getActiveCVs()` checks active rows for `'id'` and `'en'`, seeds any missing language from `SEED_CV`, and returns `{ id, en, dbConnected: true, updatedAt }`.
- `publishCV(lang, content, sourceFilename)` validates `content` with `CVContentSchema`, runs a transaction (`UPDATE cv_documents SET is_active = 0 WHERE lang = ? AND is_active = 1` then `INSERT INTO cv_documents ...`), and returns `{ updatedAt }`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/__tests__/db.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/lib/db.ts src/lib/__tests__/db.test.ts
git commit -m "feat: add Turso libSQL repository with auto-seeding and versioning"
```

---

### Task 4: Admin Session Authentication (`src/lib/auth.ts` & `src/app/api/auth/route.ts`)

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/app/api/auth/route.ts`
- Test: `src/lib/__tests__/auth.test.ts`

**Interfaces:**
- Produces:
  - `export const ADMIN_COOKIE_NAME = 'cv_admin_session'`
  - `export function verifyAdminPassword(password: string): boolean`
  - `export function signSessionToken(): string`
  - `export function verifySessionToken(token: string | undefined): boolean`
  - `export async function isAdminAuthenticated(): Promise<boolean>`

- [ ] **Step 1: Write the failing test**

Create `src/lib/__tests__/auth.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/__tests__/auth.test.ts`
Expected: FAIL with module not found (`../auth`).

- [ ] **Step 3: Implement `src/lib/auth.ts` and `src/app/api/auth/route.ts`**

- `src/lib/auth.ts`: Uses `node:crypto` (`timingSafeEqual`, `createHmac`) to verify `ADMIN_PASSWORD` and sign/verify `<expiryMs>.<hmacHex>` tokens.
- `src/app/api/auth/route.ts`: `POST` verifies `{ password }`, sets `httpOnly`, `sameSite: 'lax'`, `secure: process.env.NODE_ENV === 'production'` cookie; `DELETE` clears the cookie; `GET` returns `{ authenticated: boolean }`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/__tests__/auth.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth.ts src/app/api/auth/route.ts src/lib/__tests__/auth.test.ts
git commit -m "feat: add HMAC-signed cookie authentication for /admin"
```

---

### Task 5: PDF Text Extraction & Section Parser (`src/lib/pdf-parser.ts` & `src/app/api/cv/parse/route.ts`)

**Files:**
- Create: `src/lib/pdf-parser.ts`
- Create: `src/app/api/cv/parse/route.ts`
- Test: `src/lib/__tests__/pdf-parser.test.ts`

**Interfaces:**
- Consumes: `CVContent`, `Language` from `@/lib/schema`, `SEED_CV` from `@/data/seed-cv`, `isAdminAuthenticated` from `@/lib/auth`
- Produces:
  - `export function parseCvText(rawText: string, lang: Language): CVContent`
  - `export async function extractTextFromPdfBuffer(buffer: Uint8Array): Promise<string>`

- [ ] **Step 1: Write the failing test**

Create `src/lib/__tests__/pdf-parser.test.ts`:
```ts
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
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/__tests__/pdf-parser.test.ts`
Expected: FAIL with module not found (`../pdf-parser`).

- [ ] **Step 3: Implement `src/lib/pdf-parser.ts` and `src/app/api/cv/parse/route.ts`**

- `src/lib/pdf-parser.ts`: Uses `extractText` from `unpdf` on `Uint8Array`, and `parseCvText(rawText, lang)` extracts email, phone, and splits major headings (`Experience`, `Education`, `Research & Publication`, `Keahlian & Kompetensi` / `Skills & Competencies`), falling back to `SEED_CV[lang]` defaults for any missing section so the `/admin` editor always receives a valid `CVContent` object ready for review.
- `src/app/api/cv/parse/route.ts`: Checks `isAdminAuthenticated()` (`401` if false), reads `multipart/form-data` (`file` and `lang`), rejects non-PDF or `> 5MB` (`400`), returns `{ parsed: CVContent, rawTextPreview: string }`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/__tests__/pdf-parser.test.ts`
Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add src/lib/pdf-parser.ts src/app/api/cv/parse/route.ts src/lib/__tests__/pdf-parser.test.ts
git commit -m "feat: add PDF text extraction and CV section parser endpoint"
```

---

### Task 6: CV Read/Publish API (`src/app/api/cv/route.ts`)

**Files:**
- Create: `src/app/api/cv/route.ts`

**Interfaces:**
- Consumes: `getActiveCVs`, `publishCV` from `@/lib/db`, `CVContentSchema` from `@/lib/schema`, `isAdminAuthenticated` from `@/lib/auth`
- Produces: `GET /api/cv` and `PUT /api/cv` Next.js Route Handlers.

- [ ] **Step 1: Implement `src/app/api/cv/route.ts`**

- `GET`: Calls `getActiveCVs()`, returns `NextResponse.json(data)`.
- `PUT`: Checks `isAdminAuthenticated()` (`401` if false), parses `{ lang, data, sourceFilename }`, validates `lang` (`'id' | 'en'`) and `CVContentSchema.safeParse(data)` (`400` with Zod issues if invalid), calls `publishCV(lang, parsed.data, sourceFilename)`, calls `revalidatePath('/')`, and returns `{ ok: true, updatedAt }`.

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: PASS with 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/api/cv/route.ts
git commit -m "feat: add GET and protected PUT /api/cv endpoints"
```

---

### Task 7: Cyber Data Matrix + Glassmorphism Public CV UI

**Files:**
- Modify: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`
- Create: `src/components/ui/MatrixBackground.tsx`, `src/components/ui/ControlsBar.tsx`
- Create: `src/components/cv/CVView.tsx`

**Interfaces:**
- Consumes: `getActiveCVs` from `@/lib/db`, `CVContent`, `Language` from `@/lib/schema`
- Produces: Interactive bilingual (`id` / `en`) Cyber Data Matrix + Glassmorphism Web CV at `/` with Dark/Light toggle and `@media print` A4 formatting.

- [ ] **Step 1: Update `src/app/globals.css` with Glassmorphism utilities and `@media print` A4 rules**
- [ ] **Step 2: Update `src/app/layout.tsx` with `Geist` / `Geist_Mono` (or `Inter` / `JetBrains_Mono`) fonts and SEO metadata**
- [ ] **Step 3: Create `src/components/ui/MatrixBackground.tsx` (subtle cyber data grid + low-contrast emerald/cyan telemetry accents, hidden in `@media print`)**
- [ ] **Step 4: Create `src/components/ui/ControlsBar.tsx` (`ID / EN` toggle, `Dark / Light` toggle, `Print / Save PDF` button, subtle `/admin` link)**
- [ ] **Step 5: Create `src/components/cv/CVView.tsx` rendering Hero/Summaries, Experience Timeline, Education Grid, Research & Publication Grid, and Competencies Grid**
- [ ] **Step 6: Wire `src/app/page.tsx` (`export const dynamic = 'force-dynamic'`) to `getActiveCVs()` and render `<CVView />`**
- [ ] **Step 7: Verify TypeScript & Build**

Run: `npx tsc --noEmit && npm run build`
Expected: PASS with 0 errors.

- [ ] **Step 8: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx src/app/page.tsx src/components/ui/ src/components/cv/
git commit -m "feat: implement Cyber Data Matrix + Glassmorphism bilingual CV UI"
```

---

### Task 8: Protected `/admin` Portal & Final Verification

**Files:**
- Create: `src/components/admin/AdminDashboard.tsx`
- Create: `src/app/admin/page.tsx`

**Interfaces:**
- Consumes: `/api/auth`, `/api/cv`, `/api/cv/parse`, `CVContent`, `Language`
- Produces: Protected `/admin` UI with password login, Turso connection status indicator, `id`/`en` language tabs, PDF upload + parse trigger, editable form fields for all CV sections, and Publish button.

- [ ] **Step 1: Create `src/components/admin/AdminDashboard.tsx` handling login state, `id`/`en` tabs, PDF upload (`POST /api/cv/parse`), editable form preview, and Publish (`PUT /api/cv`)**
- [ ] **Step 2: Create `src/app/admin/page.tsx` server wrapper checking `isAdminAuthenticated()` and loading `getActiveCVs()`**
- [ ] **Step 3: Run full test suite, typecheck, lint, and production build**

Run:
```bash
npx vitest run && npx tsc --noEmit && npm run lint && npm run build
```
Expected: All tests pass, 0 TypeScript errors, 0 ESLint errors, and production build succeeds.

- [ ] **Step 4: Commit**

```bash
git add src/components/admin/ src/app/admin/
git commit -m "feat: add protected /admin portal for dual-language PDF upload and Turso publishing"
```
