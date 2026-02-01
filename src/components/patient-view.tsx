'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { AlertCircle, Ticket, CheckCircle } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { collection, doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import type { ClinicStatus, Patient, Leave } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { formatDateToYYYYMMDD } from '@/lib/utils';

const LOCAL_STORAGE_KEY = 'patient-token-id';
const MAX_TOKENS_PER_DAY = 50;

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  phone: z.string().optional(),
});

interface PatientViewProps {
  status: ClinicStatus | null;
}

export function PatientView({ status }: PatientViewProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [bookedPatientId, setBookedPatientId] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const previousTokenRef = useRef<number | undefined>();

  // Fetch leave dates
  const leavesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'leaves');
  }, [firestore]);
  const { data: leaves = [] } = useCollection<Leave>(leavesQuery);

  const todayStr = formatDateToYYYYMMDD(new Date());
  const isLeaveDay = leaves.some(l => l.id === todayStr);

  useEffect(() => {
    const storedId = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedId) {
      setBookedPatientId(storedId);
    }
  }, []);
  
  const patientRef = useMemoFirebase(() => {
    if (!firestore || !bookedPatientId) return null;
    return doc(firestore, 'patients', bookedPatientId);
  }, [firestore, bookedPatientId]);

  const { data: patient } = useDoc<Patient>(patientRef);

  useEffect(() => {
    const currentToken = status?.currentToken;
    const previousToken = previousTokenRef.current;

    // Play sound only when the token increments
    if (
      typeof currentToken === 'number' &&
      typeof previousToken === 'number' &&
      currentToken > previousToken &&
      patient
    ) {
      if (patient.token >= currentToken) {
        const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
        audio.play().catch(e => console.error("Error playing sound:", e));
      }
    }

    previousTokenRef.current = currentToken;
  }, [status?.currentToken, patient]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', phone: '' },
  });

  const handleBookToken = async (values: z.infer<typeof formSchema>) => {
    if (!firestore || !status) return;

    if (status.totalTokens >= MAX_TOKENS_PER_DAY) {
        toast({
            variant: "destructive",
            title: "Session Full",
            description: "No more tokens can be issued for today.",
        });
        return;
    }

    setIsBooking(true);

    try {
        const statusRef = doc(firestore, 'status', 'main');
        
        const newPatientId = await runTransaction(firestore, async (transaction) => {
            const statusDoc = await transaction.get(statusRef);
            if (!statusDoc.exists()) {
                throw new Error("Clinic status document does not exist!");
            }
            if(isLeaveDay || !statusDoc.data().isOpen) {
                throw new Error("The clinic is currently closed.");
            }
            
            const currentStatus = statusDoc.data();
            const newTokenNumber = currentStatus.totalTokens + 1;
            
            const newPatientRef = doc(collection(firestore, 'patients'));
            
            const newPatientData: Partial<Patient> & { arrivalTime: any } = {
                name: values.name,
                token: newTokenNumber,
                arrivalTime: serverTimestamp(),
            };
            if(values.phone) {
                newPatientData.phone = values.phone;
            }

            transaction.set(newPatientRef, newPatientData);
            
            transaction.update(statusRef, {
                totalTokens: newTokenNumber
            });

            return newPatientRef.id;
        });

        localStorage.setItem(LOCAL_STORAGE_KEY, newPatientId);
        setBookedPatientId(newPatientId);
        
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
        });

        toast({
            title: "Token Booked!",
            description: "Your spot in the queue is confirmed.",
        });

    } catch (e: any) {
        console.error("Error booking token: ", e);
        toast({
            variant: "destructive",
            title: "Booking Failed",
            description: e.message || "Could not book your token. Please try again.",
        });
    } finally {
        setIsBooking(false);
    }
  };

  const clearBooking = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setBookedPatientId(null);
    form.reset();
  }

  if (bookedPatientId && patient) {
    const currentToken = status?.currentToken ?? 0;
    const yourToken = patient.token;
    const tokensAhead = Math.max(0, yourToken - currentToken);
    const waitTime = tokensAhead * 10;

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative overflow-hidden rounded-xl border bg-card/60 p-6 text-card-foreground shadow-lg backdrop-blur-sm"
        >
            <CardHeader className="p-0">
                <CardTitle className="flex items-center gap-3 text-xl font-medium">
                    <CheckCircle className="h-6 w-6 text-green-400" />
                    <span>Your Live Token</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-6">
                <div className="grid grid-cols-2 gap-6 text-center">
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Your Token #</p>
                        <p className="text-5xl font-bold">{yourToken}</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Now Serving</p>
                        <p className="text-5xl font-bold">{currentToken}</p>
                    </div>
                </div>
                <div className="mt-6 rounded-lg bg-primary/10 p-4 text-center">
                    <p className="font-medium text-primary">Smart Wait Time</p>
                    <p className="text-3xl font-bold text-primary">~{waitTime} mins</p>
                    <p className="text-xs text-primary/80">{tokensAhead} {tokensAhead === 1 ? 'person' : 'people'} ahead of you</p>
                </div>
                 <Button variant="link" onClick={clearBooking} className="mt-2 w-full text-muted-foreground">Book for someone else</Button>
            </CardContent>
        </motion.div>
    );
  }

  const isEmergencyStop = status && !status.isOpen && status.totalTokens > 0 && !isLeaveDay;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-medium">
            <Ticket className="h-5 w-5 text-primary"/>
            Book Your Token
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isEmergencyStop ? (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>URGENT: Session Cancelled</AlertTitle>
                <AlertDescription>
                    The session has been cancelled due to an emergency. You will be prioritized tomorrow.
                </AlertDescription>
            </Alert>
        ) : (status && !status.isOpen) || isLeaveDay ? (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Doctor is Away</AlertTitle>
                <AlertDescription>
                    The clinic is currently closed. Please check back later.
                </AlertDescription>
            </Alert>
        ) : (
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleBookToken)} className="space-y-4">
                     <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Jane Doe" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Phone Number (Optional)</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. (555) 123-4567" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={isBooking || !status || isLeaveDay || (status?.totalTokens ?? 0) >= MAX_TOKENS_PER_DAY}
                    >
                        {isBooking ? 'Booking...' : ((status?.totalTokens ?? 0) >= MAX_TOKENS_PER_DAY ? 'Session Full' : 'Get Token')}
                    </Button>
                </form>
            </Form>
        )}
      </CardContent>
    </Card>
  );
}
