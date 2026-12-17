import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { getActiveCVs, publishCV } from '@/lib/db';
import { CVContentSchema, type Language } from '@/lib/schema';

export async function GET() {
  const cvs = await getActiveCVs();
  return NextResponse.json(cvs);
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      lang?: unknown;
      data?: unknown;
      sourceFilename?: unknown;
    };

    const lang: Language | null =
      body.lang === 'id' || body.lang === 'en' ? body.lang : null;
    if (!lang) {
      return NextResponse.json({ error: 'Invalid lang (expected "id" or "en")' }, { status: 400 });
    }

    const parsed = CVContentSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const sourceFilename =
      typeof body.sourceFilename === 'string' ? body.sourceFilename : undefined;

    const result = await publishCV(lang, parsed.data, sourceFilename);
    revalidatePath('/');
    revalidatePath('/admin');

    return NextResponse.json({ ok: true, updatedAt: result.updatedAt });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to publish CV';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
