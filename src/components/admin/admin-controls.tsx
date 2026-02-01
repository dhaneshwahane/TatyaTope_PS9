'use client';

import { useFirestore } from '@/firebase';
import { doc, runTransaction, writeBatch, collection, getDocs, getDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Power, RotateCcw, SkipForward, UserPlus } from 'lucide-react';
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

  const handleSeedDemo = async () => {
    if (!firestore) return;
    const statusRef = doc(firestore, 'status', 'main');
    const patientsCollectionRef = collection(firestore, 'patients');

    toast({ title: 'Seeding Demo Data', description: 'Adding 5 fake patients to the queue...' });

    try {
      const statusDoc = await getDoc(statusRef);
      if (!statusDoc.exists()) {
        throw new Error("Clinic status not found!");
      }
      let currentTotalTokens = statusDoc.data().totalTokens || 0;

      const batch = writeBatch(firestore);
      const demoPatients = [
        { name: 'Alice Smith', phone: '555-0101' },
        { name: 'Bob Johnson', phone: '555-0102' },
        { name: 'Charlie Brown', phone: '555-0103' },
        { name: 'Diana Prince', phone: '555-0104' },
        { name: 'Ethan Hunt', phone: '555-0105' },
      ];

      demoPatients.forEach((patient) => {
        const newPatientRef = doc(patientsCollectionRef);
        currentTotalTokens++;
        batch.set(newPatientRef, {
          ...patient,
          token: currentTotalTokens,
          arrivalTime: serverTimestamp(),
        });
      });

      batch.update(statusRef, { totalTokens: currentTotalTokens });

      await batch.commit();
      toast({ title: 'Demo Data Seeded!', description: '5 patients have been added.' });
    } catch (e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Error Seeding Data', description: e.message });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Master Controls</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Button onClick={handleServeNext} disabled={!status?.isOpen}>
          <SkipForward className="mr-2 h-4 w-4" /> Serve Next
        </Button>
        <Button onClick={handleToggleOpen} variant={status?.isOpen ? "destructive" : "default"} disabled={!status}>
          <Power className="mr-2 h-4 w-4" /> {status?.isOpen ? 'Emergency Stop' : 'Open Clinic'}
        </Button>
        <Button onClick={handleResetQueue} variant="outline">
          <RotateCcw className="mr-2 h-4 w-4" /> Reset Queue
        </Button>
        <Button onClick={handleSeedDemo} variant="secondary">
          <UserPlus className="mr-2 h-4 w-4" /> Seed Demo
        </Button>
      </CardContent>
    </Card>
  );
}
