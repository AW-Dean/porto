# Design Spec: Bilingual Web CV & Turso DB Admin (Cyber Data Matrix)

**Date:** 2026-12-17
**Workspace:** `/Users/andean/Dev/vercel`
**Target Platform:** Vercel (Next.js App Router) + Turso DB (`@libsql/client`)

---

## 1. Overview & Goals

Build a fast, modern, single-page bilingual Web CV (`id` / `en`) for **Andean Pradana**—highlighting a hybrid background in **Backend Engineering, Data Engineering, Data Analysis, IT Leadership, QA/QC, and IoT/SCADA**—backed by **Turso DB** and deployed on **Vercel**.

Because client/portfolio projects are typically custom and private, the public site focuses on concise, high-credibility CV content (Profile Summary, Experience, Education, Research & Publication, Competencies) with a **Cyber Data Matrix + Glassmorphism** visual theme. A protected `/admin` portal allows uploading new Indonesian and English PDF CVs to parse, preview/edit, and publish updates live to Turso DB without redeploying.

---

## 2. Visual Theme: Cyber Data Matrix + Glassmorphism

- **Default Mode (Cyber Data Matrix Dark):**
  - Deep obsidian background (`#050a0e`) with subtle canvas/CSS matrix-grid & data-stream visual accents (emerald `#10b981` and cyan `#06b6d4`) that stay low-contrast behind content so readability remains high.
  - **Glassmorphism Cards:** Translucent surfaces (`bg-slate-950/60 backdrop-blur-md`) with crisp `1px` borders (`border-emerald-500/20` / `hover:border-cyan-400/40`) and subtle glow highlights.
  - **Typography:** Clean sans-serif (`Geist` / `Inter`) for readable body copy paired with monospace (`Geist Mono` / `JetBrains Mono`) for dates, locations, status badges, and technical tags.
- **Light Mode Toggle:** Frosted light glassmorphism (`bg-white/75 backdrop-blur-md`) over a subtle technical blueprint grid.
- **Print / Save as PDF (`@media print`):** Automatically disables dark backgrounds, backdrop-blur, matrix overlays, and interactive header controls, rendering crisp black-on-white A4-ready layout.

---

## 3. Architecture & Folder Structure

Single Next.js (App Router) + TypeScript + Tailwind CSS project at the workspace root (`/Users/andean/Dev/vercel`) for zero-config Vercel deployment:

```text
/Users/andean/Dev/vercel/
├── docs/
│   └── superpowers/
│       └── specs/
│           └── 2026-12-17-vercel-turso-cv-design.md
├── src/
│   ├── app/
│   │   ├── page.tsx              # Public Web CV (Server Component, reads active ID/EN from Turso)
│   │   ├── layout.tsx            # Root layout, fonts, SEO metadata
│   │   ├── globals.css           # Tailwind CSS, glassmorphism utilities, @media print A4 rules
│   │   ├── admin/
│   │   │   └── page.tsx          # Protected /admin page (Login, dual-language PDF upload, preview/edit, publish)
│   │   └── api/
│   │       ├── auth/route.ts     # POST login / DELETE logout (signed HTTP-only cookie)
│   │       ├── cv/route.ts       # GET active CV data / PUT publish updated CV to Turso (auth required)
│   │       └── cv/parse/route.ts # POST PDF file -> extract & map to CVContent JSON (auth required)
│   ├── components/
│   │   ├── cv/                   # CVView, HeroSection, ExperienceTimeline, EducationGrid, PublicationsGrid, CompetenciesGrid
│   │   ├── admin/                # AdminLogin, PdfUploader, CvEditorForm
│   │   └── ui/                   # MatrixBackground, LanguageToggle, ThemeToggle, PrintButton
│   ├── lib/
│   │   ├── db.ts                 # Turso @libsql/client singleton & auto-init/seed helper
│   │   ├── schema.ts             # TypeScript interfaces + Zod validation schemas for CVContent
│   │   ├── auth.ts               # HMAC-SHA256 signed session cookie helpers
│   │   └── pdf-parser.ts         # Node.js PDF text extraction + section mapper to CVContent
│   └── data/
│       └── seed-cv.ts            # Initial bilingual CV data (ID & EN) derived from uploaded PDF
├── .env.local                    # Local secrets (gitignored)
├── .env.example                  # Documented env vars template
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## 4. Database Schema (Turso / libSQL)

Table `cv_documents` stores structured JSON per language (`id`, `en`) with version history (`is_active` flag):

```sql
CREATE TABLE IF NOT EXISTS cv_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lang TEXT NOT NULL CHECK (lang IN ('id', 'en')),
  data TEXT NOT NULL,
  source_filename TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cv_documents_lang_active
  ON cv_documents (lang, is_active);
```

### Data Contract (`CVContent`)

Validated by Zod (`src/lib/schema.ts`) on both API input and seed data:

- `profile`: `{ name, title, email, phone, location?, summaries: Array<{ label, text }> }`
- `experiences`: `Array<{ company, role, period, location, bullets: string[] }>`
- `educations`: `Array<{ institution, period, degree, focus }>`
- `publications`: `Array<{ publisher, year, title, description }>`
- `competencies`: `Array<{ title, description }>`

### Seeding & Versioning

- On initial read, if `cv_documents` has no active row for `id` or `en`, `src/lib/db.ts` seeds the missing language from `src/data/seed-cv.ts` (containing Andean Pradana's Indonesian CV and its English translation).
- On `PUT /api/cv` for a given `lang`, a transaction marks previous active rows for that `lang` as `is_active = 0` and inserts the new row with `is_active = 1`.

---

## 5. Data Flow & Features

1. **Public CV (`/`):**
   - Server Component fetches active `id` and `en` rows from Turso (with `dynamic = 'force-dynamic'` or `revalidatePath('/')` triggered on `/api/cv` `PUT` so updates appear immediately).
   - Client wrapper manages instant `ID` / `EN` language switching, `Dark` / `Light` theme toggle, and `Print / Save as PDF`.
2. **Admin Portal (`/admin`):**
   - **Authentication:** Password verified against `process.env.ADMIN_PASSWORD` (constant-time comparison). Issues an HMAC-SHA256 signed HTTP-only cookie using `process.env.ADMIN_SESSION_SECRET`.
   - **Dual-Version Upload:** Separate tabs for **Indonesia (`id`)** and **English (`en`)** so either or both versions can be updated independently.
   - **Parse → Preview/Edit → Publish:** Uploading a PDF calls `POST /api/cv/parse`, which extracts text and maps sections (`Experience`, `Education`, `Research & Publication`, `Keahlian & Kompetensi` / `Skills & Competencies`) into an editable form. The user reviews/adjusts fields in `/admin` and clicks **Publish** (`PUT /api/cv`) to persist to Turso.

---

## 6. Error Handling & Security

- **Auth Protection:** `PUT /api/cv` and `POST /api/cv/parse` reject unauthenticated requests with `401 Unauthorized`.
- **Database Fallback:** If `TURSO_DATABASE_URL` is not yet configured or unreachable, `/` falls back gracefully to `seed-cv.ts` (displaying a subtle non-intrusive status indicator in `/admin` explaining that Turso env vars are missing/disconnected).
- **Schema Validation:** All incoming `CVContent` payloads are validated with Zod before writing to Turso; invalid payloads return `400 Bad Request` with field-level details.
- **PDF Upload Validation:** Rejects non-PDF files or files exceeding 5 MB with `400 Bad Request`.

---

## 7. Verification & Testing (MVP)

- Unit tests (Vitest) covering:
  - Zod schema validation (`CVContent`) for valid and malformed payloads.
  - PDF text-to-`CVContent` section parser with sample CV text (ID & EN).
  - Session cookie sign/verify helper (`src/lib/auth.ts`).
- `npm run lint`, `npx tsc --noEmit`, and `npm run build` must pass cleanly before deployment to Vercel.
