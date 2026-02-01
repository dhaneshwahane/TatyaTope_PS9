'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { doc, setDoc, deleteDoc, collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarIcon, Trash2 } from 'lucide-react';
import { formatDateToYYYYMMDD } from '@/lib/utils';
import type { Leave } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';


export function LeaveManagement() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(new Date());

  const leavesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'leaves');
  }, [firestore]);

  const { data: leaves = [] } = useCollection<Leave>(leavesQuery);

  const leaveDates = leaves.map(l => new Date(l.id));

  const handleDayClick = async (day: Date | undefined) => {
    if (!day || !firestore) return;
    
    const dateStr = formatDateToYYYYMMDD(day);
    const leaveRef = doc(firestore, 'leaves', dateStr);
    
    const isLeaveDay = leaves.some(l => l.id === dateStr);

    try {
      if (isLeaveDay) {
        await deleteDoc(leaveRef);
        toast({ title: 'Leave Canceled', description: `Removed leave for ${dateStr}.` });
      } else {
        await setDoc(leaveRef, { date: dateStr });
        toast({ title: 'Leave Scheduled', description: `Clinic will be closed on ${dateStr}.` });
      }
      setDate(day);
    } catch (e: any) {
      console.error(e);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not update leave schedule.' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leave Management</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col md:flex-row gap-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className="w-full md:w-[280px] justify-start text-left font-normal"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, "PPP") : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              onDayClick={handleDayClick}
              modifiers={{ scheduled: leaveDates }}
              modifiersStyles={{ scheduled: { border: '2px solid hsl(var(--destructive))', borderRadius: '50%'} }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <div className="flex-1">
            <h4 className="font-medium mb-2">Scheduled Leave Dates</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
                {leaves.length > 0 ? leaves.map(leave => (
                    <div key={leave.id} className="flex justify-between items-center text-sm p-2 rounded bg-muted">
                        <span>{format(new Date(leave.id), "PPP")}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDayClick(new Date(leave.id))}>
                            <Trash2 className="h-4 w-4 text-destructive"/>
                        </Button>
                    </div>
                )) : (
                    <p className="text-sm text-muted-foreground">No leave dates scheduled.</p>
                )}
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
