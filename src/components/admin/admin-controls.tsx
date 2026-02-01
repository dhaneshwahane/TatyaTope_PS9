'use client';

import { useFirestore } from '@/firebase';
import { doc, runTransaction, writeBatch, collection, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Power, RotateCcw, SkipForward } from 'lucide-react';
import type { ClinicStatus } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface AdminControlsProps {
  status: ClinicStatus | null;
}

export function AdminControls({ status }: AdminControlsProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleServeNext = async () => {
    if (!firestore || !status) return;
    const statusRef = doc(firestore, 'status', 'main');
    try {
      await runTransaction(firestore, async (transaction) => {
        const statusDoc = await transaction.get(statusRef);
        if (!statusDoc.exists() || !statusDoc.data().isOpen) {
          throw new Error("Clinic is closed or status is unavailable.");
        }
        const newCurrentToken = statusDoc.data().currentToken + 1;
        if (newCurrentToken > statusDoc.data().totalTokens) {
            toast({ title: "End of Queue", description: "All patients have been served." });
            return;
        }
        transaction.update(statusRef, { currentToken: newCurrentToken });
      });
      toast({ title: "Next Patient", description: "Serving next token in queue." });
    } catch (e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Error', description: e.message });
    }
  };

  const handleToggleOpen = async () => {
    if (!firestore || !status) return;
    const statusRef = doc(firestore, 'status', 'main');
    try {
      await runTransaction(firestore, async (transaction) => {
        transaction.update(statusRef, { isOpen: !status.isOpen });
      });
      toast({ title: 'Clinic Status Updated', description: `Clinic is now ${!status.isOpen ? 'Open' : 'Closed'}.` });
    } catch (e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Error', description: "Could not update clinic status." });
    }
  };

  const handleResetQueue = async () => {
    if (!firestore) return;
    const statusRef = doc(firestore, 'status', 'main');
    const patientsCollectionRef = collection(firestore, 'patients');

    try {
      const batch = writeBatch(firestore);
      const querySnapshot = await getDocs(patientsCollectionRef);
      querySnapshot.forEach((doc) => {
        batch.delete(doc.ref);
      });
      batch.update(statusRef, { currentToken: 0, totalTokens: 0, isOpen: false });
      await batch.commit();
      toast({ title: 'Queue Reset', description: 'The patient queue has been cleared.' });
    } catch (e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Error', description: "Could not reset queue." });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Master Controls</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button onClick={handleServeNext} disabled={!status?.isOpen}>
          <SkipForward className="mr-2 h-4 w-4" /> Serve Next
        </Button>
        <Button onClick={handleToggleOpen} variant={status?.isOpen ? "destructive" : "default"} disabled={!status}>
          <Power className="mr-2 h-4 w-4" /> {status?.isOpen ? 'Emergency Stop' : 'Open Clinic'}
        </Button>
        <Button onClick={handleResetQueue} variant="outline">
          <RotateCcw className="mr-2 h-4 w-4" /> Reset Queue
        </Button>
      </CardContent>
    </Card>
  );
}
