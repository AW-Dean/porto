'use client';

import { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Cpu,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Terminal,
} from 'lucide-react';
import type { CVResponse } from '@/lib/db';
import type { Language } from '@/lib/schema';
import { MatrixBackground } from '@/components/ui/MatrixBackground';
import { ControlsBar } from '@/components/ui/ControlsBar';

interface CVViewProps {
  data: CVResponse;
}

const SECTION_LABELS: Record<
  Language,
  {
    experience: string;
    education: string;
    publications: string;
    competencies: string;
  }
> = {
  id: {
    experience: 'Pengalaman Kerja',
    education: 'Pendidikan',
    publications: 'Riset & Publikasi',
    competencies: 'Keahlian & Kompetensi',
  },
  en: {
    experience: 'Experience',
    education: 'Education',
    publications: 'Research & Publications',
    competencies: 'Skills & Competencies',
  },
};

export function CVView({ data }: CVViewProps) {
  const [lang, setLang] = useState<Language>('id');
  const [dark, setDark] = useState<boolean>(true);

  const cv = data[lang];
  const labels = SECTION_LABELS[lang];

  const glassCard = dark
    ? 'bg-slate-950/60 border-emerald-500/20 text-slate-100 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-md'
    : 'bg-white/75 border-slate-200/90 text-slate-900 shadow-sm backdrop-blur-md';

  const mutedText = dark ? 'text-slate-300' : 'text-slate-600';
  const accentText = dark ? 'text-emerald-400' : 'text-emerald-700';
  const cyanText = dark ? 'text-cyan-300' : 'text-cyan-700';

  return (
    <div className={`relative min-h-screen pb-16 transition-colors ${dark ? 'text-slate-100' : 'text-slate-900'}`}>
      <MatrixBackground dark={dark} />

      <div className="relative z-10 pt-2">
        <ControlsBar
          lang={lang}
          onLangChange={setLang}
          dark={dark}
          onToggleDark={() => setDark((prev) => !prev)}
          dbConnected={data.dbConnected}
        />

        <main className="mx-auto max-w-5xl space-y-8 px-4">
          {/* Hero & Profile Summaries */}
          <section className={`print-clean rounded-3xl border p-6 sm:p-8 ${glassCard}`}>
            <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/20 pb-6 sm:flex-row sm:items-end">
              <div>
                <div className={`mb-2 inline-flex items-center gap-2 font-mono text-xs ${accentText}`}>
                  <Terminal className="h-3.5 w-3.5" />
                  <span>PROFILE // CYBER_DATA_MATRIX</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {cv.profile.name}
                </h1>
                <p className={`mt-1 font-mono text-sm sm:text-base ${cyanText}`}>
                  {cv.profile.title}
                </p>
              </div>

              <div className={`flex flex-col gap-1.5 font-mono text-xs sm:items-end ${mutedText}`}>
                <a
                  href={`mailto:${cv.profile.email}`}
                  className="inline-flex items-center gap-2 hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{cv.profile.email}</span>
                </a>
                <a
                  href={`tel:${cv.profile.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 hover:underline"
                >
                  <Phone className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{cv.profile.phone}</span>
                </a>
                {cv.profile.location && (
                  <div className="inline-flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{cv.profile.location}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {cv.profile.summaries.map((item, idx) => (
                <div
                  key={item.label}
                  className={`print-clean rounded-2xl border p-4 ${
                    dark
                      ? 'border-emerald-500/15 bg-slate-900/50'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <div className={`mb-1.5 font-mono text-xs font-semibold ${accentText}`}>
                    [0{idx + 1}] {item.label}
                  </div>
                  <p className={`text-sm leading-relaxed ${mutedText}`}>{item.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Experience Timeline */}
          <section className={`print-clean rounded-3xl border p-6 sm:p-8 ${glassCard}`}>
            <div className="mb-6 flex items-center gap-2.5">
              <Briefcase className={`h-5 w-5 ${accentText}`} />
              <h2 className="text-xl font-bold tracking-tight">{labels.experience}</h2>
            </div>

            <div className="space-y-6 border-l border-emerald-500/30 pl-5">
              {cv.experiences.map((exp) => (
                <article
                  key={`${exp.company}-${exp.period}`}
                  className="print-break-avoid relative"
                >
                  <span
                    className={`no-print absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border ${
                      dark
                        ? 'border-emerald-300 bg-emerald-400 shadow-[0_0_8px_#34d399]'
                        : 'border-emerald-700 bg-emerald-600'
                    }`}
                  />
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <div>
                      <h3 className="text-base font-semibold">{exp.role}</h3>
                      <p className={`text-sm font-medium ${cyanText}`}>{exp.company}</p>
                    </div>
                    <div className={`font-mono text-xs ${mutedText} sm:text-right`}>
                      <div>{exp.period}</div>
                      <div>{exp.location}</div>
                    </div>
                  </div>

                  <ul className={`mt-2.5 list-disc space-y-1.5 pl-4 text-sm leading-relaxed ${mutedText}`}>
                    {exp.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          {/* Education & Research/Publications */}
          <div className="grid gap-8 lg:grid-cols-2">
            <section className={`print-clean rounded-3xl border p-6 sm:p-8 ${glassCard}`}>
              <div className="mb-5 flex items-center gap-2.5">
                <GraduationCap className={`h-5 w-5 ${accentText}`} />
                <h2 className="text-xl font-bold tracking-tight">{labels.education}</h2>
              </div>

              <div className="space-y-4">
                {cv.educations.map((edu) => (
                  <div
                    key={`${edu.institution}-${edu.period}`}
                    className={`print-clean print-break-avoid rounded-2xl border p-4 ${
                      dark
                        ? 'border-emerald-500/15 bg-slate-900/50'
                        : 'border-slate-200 bg-slate-50/80'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold">{edu.institution}</h3>
                      <span className={`font-mono text-xs ${cyanText}`}>{edu.period}</span>
                    </div>
                    <p className={`mt-1 text-sm font-medium ${accentText}`}>{edu.degree}</p>
                    <p className={`mt-1 text-sm ${mutedText}`}>{edu.focus}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className={`print-clean rounded-3xl border p-6 sm:p-8 ${glassCard}`}>
              <div className="mb-5 flex items-center gap-2.5">
                <BookOpen className={`h-5 w-5 ${accentText}`} />
                <h2 className="text-xl font-bold tracking-tight">{labels.publications}</h2>
              </div>

              <div className="space-y-4">
                {cv.publications.map((pub) => (
                  <div
                    key={`${pub.title}-${pub.year}`}
                    className={`print-clean print-break-avoid rounded-2xl border p-4 ${
                      dark
                        ? 'border-emerald-500/15 bg-slate-900/50'
                        : 'border-slate-200 bg-slate-50/80'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className={`font-mono text-xs ${cyanText}`}>{pub.publisher}</span>
                      <span className={`font-mono text-xs ${mutedText}`}>{pub.year}</span>
                    </div>
                    <h3 className="mt-1 font-semibold">{pub.title}</h3>
                    <p className={`mt-1 text-sm leading-relaxed ${mutedText}`}>{pub.description}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Competencies */}
          <section className={`print-clean rounded-3xl border p-6 sm:p-8 ${glassCard}`}>
            <div className="mb-5 flex items-center gap-2.5">
              <Cpu className={`h-5 w-5 ${accentText}`} />
              <h2 className="text-xl font-bold tracking-tight">{labels.competencies}</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {cv.competencies.map((comp) => (
                <div
                  key={comp.title}
                  className={`print-clean print-break-avoid rounded-2xl border p-4 ${
                    dark
                      ? 'border-emerald-500/15 bg-slate-900/50'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <h3 className={`font-semibold ${accentText}`}>{comp.title}</h3>
                  <p className={`mt-1.5 text-sm leading-relaxed ${mutedText}`}>{comp.description}</p>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
