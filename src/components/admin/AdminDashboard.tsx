'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  FileUp,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import type { CVResponse } from '@/lib/db';
import type { CVContent, Language } from '@/lib/schema';

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialData: CVResponse;
}

export function AdminDashboard({
  initialAuthenticated,
  initialData,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeLang, setActiveLang] = useState<Language>('id');
  const [cvState, setCvState] = useState<Record<Language, CVContent>>({
    id: initialData.id,
    en: initialData.en,
  });
  const [sourceFiles, setSourceFiles] = useState<Partial<Record<Language, string>>>({});
  const [parsing, setParsing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const current = cvState[activeLang];

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setAuthError(data.error ?? 'Login failed');
        return;
      }
      setAuthenticated(true);
      setPassword('');
    } catch {
      setAuthError('Network error while logging in');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth', { method: 'DELETE' });
    setAuthenticated(false);
  }

  async function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatusMsg(null);
    setParsing(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('lang', activeLang);

      const res = await fetch('/api/cv/parse', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        parsed?: CVContent;
        filename?: string;
        error?: string;
      };

      if (!res.ok || !data.parsed) {
        setStatusMsg({ type: 'err', text: data.error ?? 'Failed to parse PDF' });
        return;
      }

      setCvState((prev) => ({ ...prev, [activeLang]: data.parsed! }));
      setSourceFiles((prev) => ({ ...prev, [activeLang]: data.filename ?? file.name }));
      setStatusMsg({
        type: 'ok',
        text: `PDF "${file.name}" extracted into ${activeLang.toUpperCase()} editor. Review fields below, then click Publish.`,
      });
    } catch {
      setStatusMsg({ type: 'err', text: 'Failed to upload PDF' });
    } finally {
      setParsing(false);
      e.target.value = '';
    }
  }

  async function handlePublish() {
    setStatusMsg(null);
    setPublishing(true);
    try {
      const res = await fetch('/api/cv', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang: activeLang,
          data: current,
          sourceFilename: sourceFiles[activeLang],
        }),
      });
      const data = (await res.json()) as { ok?: boolean; updatedAt?: string; error?: string };
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: data.error ?? 'Failed to publish to Turso DB' });
        return;
      }
      setStatusMsg({
        type: 'ok',
        text: `Published ${activeLang.toUpperCase()} CV to Turso DB (${data.updatedAt ?? 'now'}).`,
      });
    } catch {
      setStatusMsg({ type: 'err', text: 'Network error while publishing' });
    } finally {
      setPublishing(false);
    }
  }

  function updateCurrent(updater: (prev: CVContent) => CVContent) {
    setCvState((prev) => ({
      ...prev,
      [activeLang]: updater(prev[activeLang]),
    }));
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050a0e] cyber-grid-dark px-4 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-emerald-500/25 bg-slate-950/80 p-8 shadow-2xl backdrop-blur-md">
          <div className="mb-6 flex items-center gap-2 font-mono text-xs text-emerald-400">
            <Lock className="h-4 w-4" />
            <span>ADMIN.AUTH // CYBER_DATA_MATRIX</span>
          </div>
          <h1 className="text-2xl font-bold">CV Admin Portal</h1>
          <p className="mt-1 text-sm text-slate-400">
            Masukkan password admin untuk mengelola dan mengupload CV versi Indonesia &amp; English.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block font-mono text-xs text-slate-300">
                ADMIN_PASSWORD
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-emerald-500/30 bg-slate-900/80 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 font-mono text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {authLoading ? 'VERIFYING...' : 'UNLOCK_ADMIN'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 hover:text-cyan-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke CV Publik</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050a0e] cyber-grid-dark pb-16 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-emerald-500/20 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 font-mono text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Public CV</span>
            </Link>
            <span className="font-mono text-sm font-semibold text-emerald-400">
              CV_MANAGER // TURSO_SYNC
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-1.5 font-mono text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{publishing ? 'PUBLISHING...' : `PUBLISH (${activeLang.toUpperCase()})`}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 font-mono text-xs text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-8 max-w-5xl space-y-6 px-4">
        {/* Turso DB Status */}
        <div
          className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm ${
            initialData.dbConnected
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
          }`}
        >
          {initialData.dbConnected ? (
            <>
              <Database className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Terhubung ke <strong>Turso DB</strong>. Perubahan yang di-publish langsung tersimpan dan tampil di halaman utama.
              </span>
            </>
          ) : (
            <>
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong>TURSO_DATABASE_URL</strong> belum terkonfigurasi atau tidak terjangkau. Mengisi env Turso di <code>.env.local</code> / Vercel diperlukan sebelum Publish.
              </span>
            </>
          )}
        </div>

        {/* Language Tabs + PDF Upload */}
        <section className="rounded-3xl border border-emerald-500/20 bg-slate-950/70 p-6 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-slate-900/80 p-1 font-mono text-xs">
              <button
                type="button"
                onClick={() => setActiveLang('id')}
                className={`rounded-lg px-4 py-2 transition ${
                  activeLang === 'id'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Versi Indonesia (ID)
              </button>
              <button
                type="button"
                onClick={() => setActiveLang('en')}
                className={`rounded-lg px-4 py-2 transition ${
                  activeLang === 'en'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                English Version (EN)
              </button>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 font-mono text-xs text-cyan-300 transition hover:bg-cyan-500/20">
              <FileUp className="h-4 w-4" />
              <span>
                {parsing
                  ? 'EXTRACTING PDF...'
                  : `Upload PDF (${activeLang.toUpperCase()})`}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handlePdfUpload}
                disabled={parsing}
                className="hidden"
              />
            </label>
          </div>

          {statusMsg && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs ${
                statusMsg.type === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMsg.text}</span>
            </div>
          )}
        </section>

        {/* Profile Editor */}
        <section className="rounded-3xl border border-emerald-500/20 bg-slate-950/70 p-6 backdrop-blur-md">
          <h2 className="mb-4 font-mono text-sm font-semibold text-emerald-400">
            01. PROFILE ({activeLang.toUpperCase()})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-xs text-slate-400">Name</label>
              <input
                value={current.profile.name}
                onChange={(e) =>
                  updateCurrent((p) => ({
                    ...p,
                    profile: { ...p.profile, name: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs text-slate-400">Headline Title</label>
              <input
                value={current.profile.title}
                onChange={(e) =>
                  updateCurrent((p) => ({
                    ...p,
                    profile: { ...p.profile, title: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs text-slate-400">Email</label>
              <input
                value={current.profile.email}
                onChange={(e) =>
                  updateCurrent((p) => ({
                    ...p,
                    profile: { ...p.profile, email: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs text-slate-400">Phone</label>
              <input
                value={current.profile.phone}
                onChange={(e) =>
                  updateCurrent((p) => ({
                    ...p,
                    profile: { ...p.profile, phone: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <label className="block font-mono text-xs text-slate-400">Summaries</label>
            {current.profile.summaries.map((sum, idx) => (
              <div key={idx} className="grid gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3 sm:grid-cols-3">
                <input
                  value={sum.label}
                  onChange={(e) =>
                    updateCurrent((p) => {
                      const next = [...p.profile.summaries];
                      next[idx] = { ...next[idx], label: e.target.value };
                      return { ...p, profile: { ...p.profile, summaries: next } };
                    })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-emerald-300 outline-none"
                />
                <textarea
                  rows={2}
                  value={sum.text}
                  onChange={(e) =>
                    updateCurrent((p) => {
                      const next = [...p.profile.summaries];
                      next[idx] = { ...next[idx], text: e.target.value };
                      return { ...p, profile: { ...p.profile, summaries: next } };
                    })
                  }
                  className="sm:col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Experiences Editor */}
        <section className="rounded-3xl border border-emerald-500/20 bg-slate-950/70 p-6 backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-sm font-semibold text-emerald-400">
              02. EXPERIENCE ({current.experiences.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                updateCurrent((p) => ({
                  ...p,
                  experiences: [
                    {
                      company: 'Company Name',
                      role: 'Role Title',
                      period: '2025 - Present',
                      location: 'Indonesia',
                      bullets: ['Key achievement or responsibility'],
                    },
                    ...p.experiences,
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300 hover:bg-emerald-500/20"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Role</span>
            </button>
          </div>

          <div className="space-y-4">
            {current.experiences.map((exp, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-cyan-300">#{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCurrent((p) => ({
                        ...p,
                        experiences: p.experiences.filter((_, i) => i !== idx),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    value={exp.company}
                    placeholder="Company"
                    onChange={(e) =>
                      updateCurrent((p) => {
                        const next = [...p.experiences];
                        next[idx] = { ...next[idx], company: e.target.value };
                        return { ...p, experiences: next };
                      })
                    }
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none"
                  />
                  <input
                    value={exp.role}
                    placeholder="Role"
                    onChange={(e) =>
                      updateCurrent((p) => {
                        const next = [...p.experiences];
                        next[idx] = { ...next[idx], role: e.target.value };
                        return { ...p, experiences: next };
                      })
                    }
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white outline-none"
                  />
                  <input
                    value={exp.period}
                    placeholder="Period"
                    onChange={(e) =>
                      updateCurrent((p) => {
                        const next = [...p.experiences];
                        next[idx] = { ...next[idx], period: e.target.value };
                        return { ...p, experiences: next };
                      })
                    }
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-200 outline-none"
                  />
                  <input
                    value={exp.location}
                    placeholder="Location"
                    onChange={(e) =>
                      updateCurrent((p) => {
                        const next = [...p.experiences];
                        next[idx] = { ...next[idx], location: e.target.value };
                        return { ...p, experiences: next };
                      })
                    }
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-200 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-xs text-slate-400">
                    Bullets (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={exp.bullets.join('\n')}
                    onChange={(e) =>
                      updateCurrent((p) => {
                        const next = [...p.experiences];
                        const lines = e.target.value
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean);
                        next[idx] = {
                          ...next[idx],
                          bullets: lines.length > 0 ? lines : [''],
                        };
                        return { ...p, experiences: next };
                      })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200 outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
