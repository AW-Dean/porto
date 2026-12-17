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
