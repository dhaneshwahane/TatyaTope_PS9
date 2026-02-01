'use client';

import { useFirestore } from '@/firebase';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, PhoneForwarded, User, UserX } from 'lucide-react';
import type { Patient } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';

interface AdminQueueListProps {
  queue: Patient[];
  currentToken: number;
}

export function AdminQueueList({ queue, currentToken }: AdminQueueListProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const waitingQueue = queue.filter(p => p.token >= currentToken).sort((a, b) => a.token - b.token);

  const handleCallPatient = async (token: number) => {
    if (!firestore) return;
    const statusRef = doc(firestore, 'status', 'main');
    try {
        await updateDoc(statusRef, { currentToken: token });
        toast({ title: 'Patient Called', description: `Now serving token #${token}.` });
    } catch(e: any) {
        console.error(e);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not call patient.' });
    }
  };

  const handleSkipPatient = async (patientId: string) => {
    if (!firestore) return;
    const patientRef = doc(firestore, 'patients', patientId);
     try {
        await deleteDoc(patientRef);
        toast({ title: 'Patient Skipped', description: 'Patient has been removed from queue.' });
    } catch(e: any) {
        console.error(e);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not skip patient.' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Patients</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
            {waitingQueue.length > 0 ? (
                <ul className="space-y-2">
                    {waitingQueue.map(patient => (
                        <li key={patient.id} className="flex items-center justify-between p-3 rounded-lg border">
                            <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/50 text-xl font-bold text-accent-foreground">
                                    {patient.token}
                                </div>
                                <div>
                                    <p className="font-semibold flex items-center gap-2"><User className="h-4 w-4"/>{patient.name}</p>
                                    {patient.phone && <p className="text-sm text-muted-foreground flex items-center gap-2"><Phone className="h-4 w-4"/>{patient.phone}</p>}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button size="sm" variant="outline" onClick={() => handleCallPatient(patient.token)}>
                                    <PhoneForwarded className="h-4 w-4 mr-2"/> Call
                                </Button>
                                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => handleSkipPatient(patient.id)}>
                                    <UserX className="h-4 w-4 mr-2"/> Skip
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">No patients waiting in the queue.</p>
                </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
