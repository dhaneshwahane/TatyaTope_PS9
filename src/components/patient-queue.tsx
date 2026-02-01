"use client";

import type { Patient } from "@/lib/types";
import { formatTime } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Clock, Hourglass } from "lucide-react";

interface PatientQueueProps {
  queue: Patient[];
  currentToken: number;
}

export function PatientQueue({ queue, currentToken }: PatientQueueProps) {
  const waitingQueue = queue.filter(p => p.token >= currentToken);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-medium">
          <Hourglass className="h-5 w-5 text-primary" />
          Patient Queue
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96 w-full">
          {waitingQueue.length > 0 ? (
            <ul className="space-y-3 pr-4">
              <AnimatePresence initial={false}>
                {waitingQueue.map((patient) => (
                  <motion.li
                    key={patient.id}
                    layout
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarFallback className="bg-primary/10 text-primary">
                          <User className="h-5 w-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{patient.name}</p>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>Arrived at {formatTime(patient.arrivalTime)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/50 text-xl font-bold text-accent-foreground">
                      {patient.token}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <div className="flex h-full min-h-48 flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-primary/10 p-4">
                <Hourglass className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Queue is Empty</h3>
              <p className="text-muted-foreground">No patients are currently waiting.</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
