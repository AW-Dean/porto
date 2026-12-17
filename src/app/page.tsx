import { Suspense } from 'react';
import { connection } from 'next/server';
import { getActiveCVs } from '@/lib/db';
import { CVView } from '@/components/cv/CVView';

async function CVLoader() {
  await connection();
  const data = await getActiveCVs();
  return <CVView data={data} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050a0e]" />}>
      <CVLoader />
    </Suspense>
  );
}
