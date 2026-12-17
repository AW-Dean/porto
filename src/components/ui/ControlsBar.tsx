'use client';

import Link from 'next/link';
import { Globe, Moon, Printer, Shield, Sun } from 'lucide-react';
import type { Language } from '@/lib/schema';

interface ControlsBarProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  dark: boolean;
  onToggleDark: () => void;
  dbConnected: boolean;
}

export function ControlsBar({
  lang,
  onLangChange,
  dark,
  onToggleDark,
  dbConnected,
}: ControlsBarProps) {
  const cardSurface = dark
    ? 'bg-slate-950/70 border-emerald-500/25 text-slate-200'
    : 'bg-white/80 border-slate-200 text-slate-800 shadow-sm';

  return (
    <header className="no-print sticky top-4 z-30 mx-auto mb-8 max-w-5xl px-4">
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 backdrop-blur-md transition-colors ${cardSurface}`}
      >
        <div className="flex items-center gap-2 font-mono text-xs">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              dbConnected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400'
            }`}
          />
          <span className={dark ? 'text-emerald-300/90' : 'text-emerald-700'}>
            {dbConnected ? 'TURSO.DB // LIVE' : 'SEED.DATA // LOCAL'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex items-center rounded-lg border p-0.5 font-mono text-xs ${
              dark ? 'border-emerald-500/25 bg-slate-900/70' : 'border-slate-200 bg-slate-100'
            }`}
          >
            <Globe className="mx-1.5 h-3.5 w-3.5 opacity-60" />
            <button
              type="button"
              onClick={() => onLangChange('id')}
              className={`rounded-md px-2.5 py-1 transition ${
                lang === 'id'
                  ? dark
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-white text-slate-900 shadow-xs'
                  : 'opacity-65 hover:opacity-100'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onLangChange('en')}
              className={`rounded-md px-2.5 py-1 transition ${
                lang === 'en'
                  ? dark
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'bg-white text-slate-900 shadow-xs'
                  : 'opacity-65 hover:opacity-100'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label="Toggle theme"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
              dark
                ? 'border-emerald-500/25 bg-slate-900/70 text-slate-200 hover:border-cyan-400/50'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {dark ? <Sun className="h-3.5 w-3.5 text-amber-300" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{dark ? 'Light' : 'Matrix'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
              dark
                ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20'
                : 'border-slate-200 bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{lang === 'id' ? 'Cetak PDF' : 'Print PDF'}</span>
          </button>

          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
              dark
                ? 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-emerald-400/40 hover:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
