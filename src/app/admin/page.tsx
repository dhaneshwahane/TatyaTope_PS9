'use client';

import { useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import type { ClinicStatus, Patient, Leave } from '@/lib/types';
import { AdminControls } from '@/components/admin/admin-controls';
import { AdminQueueList } from '@/components/admin/admin-queue-list';
import { LeaveManagement } from '@/components/admin/leave-management';
import { LiveStatusIndicator } from '@/components/admin/live-status-indicator';
import { Skeleton } from '@/components/ui/skeleton';
import { Logo } from '@/components/logo';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';

export default function AdminPage() {
  const firestore = useFirestore();

  const statusRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'status', 'main');
  }, [firestore]);

  const { data: status, loading: statusLoading, error: statusError } = useDoc<ClinicStatus>(statusRef);

  const patientsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'patients'), orderBy('token'));
  }, [firestore]);

  const { data: queue, loading: queueLoading, error: queueError } = useCollection<Patient>(patientsQuery);
  
  const loading = statusLoading || queueLoading;
  const isConnected = !!(status && !statusLoading && firestore);

  const error = statusError || queueError;

  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="text-center text-destructive">
          <h2 className="text-2xl font-bold">Error loading admin dashboard</h2>
          <p>{error.message}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex justify-between items-center">
            <div className="flex items-center gap-4">
                 <Logo />
                 <h2 className="text-xl font-semibold tracking-tight text-muted-foreground">/ Admin Dashboard</h2>
            </div>
            <div className="flex items-center gap-4">
              <LiveStatusIndicator isConnected={isConnected} />
              <Button asChild variant="outline">
                <Link href="/"><Home className="mr-2 h-4 w-4"/> Patient View</Link>
              </Button>
            </div>
        </header>

        <div className="grid grid-cols-1 gap-6">
            <AdminControls status={status} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <AdminQueueList queue={queue} currentToken={status?.currentToken ?? 0} />
                </div>
                <div>
                    <LeaveManagement />
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}

function LoadingSkeleton() {
    return (
        <div className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
            <div className="mx-auto max-w-7xl">
                <header className="mb-8 flex justify-between items-center">
                    <Skeleton className="h-10 w-64" />
                    <Skeleton className="h-10 w-48" />
                </header>
                <div className="grid grid-cols-1 gap-6">
                    <Skeleton className="h-32 w-full rounded-xl" />
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <Skeleton className="h-96 w-full rounded-xl lg:col-span-2" />
                        <Skeleton className="h-96 w-full rounded-xl" />
                    </div>
                </div>
            </div>
        </div>
    );
}
