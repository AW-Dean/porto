import { Suspense } from 'react';
import { connection } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { getActiveCVs } from '@/lib/db';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

async function AdminLoader() {
  await connection();
  const [authenticated, data] = await Promise.all([
    isAdminAuthenticated(),
    getActiveCVs(),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialData={data}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050a0e]" />}>
      <AdminLoader />
    </Suspense>
  );
}
