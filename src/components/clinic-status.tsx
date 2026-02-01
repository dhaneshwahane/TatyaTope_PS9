"use client";

import type { ClinicStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Power, Ticket, Users } from "lucide-react";

interface ClinicStatusCardProps {
  status: ClinicStatus;
}

export function ClinicStatusCard({ status }: ClinicStatusCardProps) {
  const progressValue =
    status.totalTokens > 0 ? (status.currentToken / status.totalTokens) * 100 : 0;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">Clinic Status</CardTitle>
        <Badge variant={status.isOpen ? "default" : "destructive"} className="gap-1.5 whitespace-nowrap bg-primary/10 text-primary data-[state=closed]:bg-destructive/10 data-[state=closed]:text-destructive">
          <Power className="h-3 w-3" />
          {status.isOpen ? "Open" : "Closed"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-6 pt-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-center space-x-4 rounded-md border p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/50 text-accent-foreground">
              <Ticket className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Now Serving</p>
              <p className="text-2xl font-bold">#{status.currentToken}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 rounded-md border p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/50 text-accent-foreground">
              <Users className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Total Patients</p>
              <p className="text-2xl font-bold">{status.totalTokens}</p>
            </div>
          </div>
        </div>
        <div>
          <div className="mb-2 flex justify-between text-sm font-medium">
            <span>Progress</span>
            <span>
              {status.currentToken} / {status.totalTokens}
            </span>
          </div>
          <Progress value={progressValue} aria-label={`${Math.round(progressValue)}% of patients served`} />
        </div>
      </CardContent>
    </Card>
  );
}
