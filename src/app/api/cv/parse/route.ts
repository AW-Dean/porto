import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { extractTextFromPdfBuffer, parseCvText } from '@/lib/pdf-parser';
import type { Language } from '@/lib/schema';

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const langParam = formData.get('lang');
    const lang: Language = langParam === 'en' ? 'en' : 'id';

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'PDF file is required' }, { status: 400 });
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Only PDF files are supported' }, { status: 400 });
    }

    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: 'PDF exceeds 5 MB limit' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const rawText = await extractTextFromPdfBuffer(new Uint8Array(arrayBuffer));
    const parsed = parseCvText(rawText, lang);

    return NextResponse.json({
      parsed,
      filename: file.name,
      rawTextPreview: rawText.slice(0, 1500),
    });
  } catch (error) {
    console.error('PDF parse error:', error);
    return NextResponse.json({ error: 'Failed to parse PDF' }, { status: 500 });
  }
}
