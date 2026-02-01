"use client";

import { useState, useEffect } from "react";
import { predictPatientETA } from "@/ai/flows/predict-patient-eta";
import type { ClinicStatus } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Bot, Timer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ETAPredictionProps {
  status: ClinicStatus;
  queueLength: number;
}

export function ETAPrediction({ status, queueLength }: ETAPredictionProps) {
  const [eta, setEta] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (status && status.isOpen && queueLength > 0 && status.currentToken <= status.totalTokens) {
      const fetchETA = async () => {
        setLoading(true);
        try {
          const result = await predictPatientETA({
            queueLength,
            currentToken: status.currentToken,
            totalTokens: status.totalTokens,
          });
          setEta(result.estimatedTime);
        } catch (error) {
          console.error("Error fetching ETA:", error);
          toast({
            variant: "destructive",
            title: "AI Prediction Failed",
            description: "Could not estimate the wait time. Please try again later.",
          });
          setEta(null);
        } finally {
          setLoading(false);
        }
      };
      fetchETA();
    } else {
      setLoading(false);
      setEta(null);
    }
  }, [status, queueLength, toast]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="space-y-2">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      );
    }
    
    if (!status.isOpen || queueLength === 0 || status.currentToken > status.totalTokens) {
       return (
        <div className="text-center">
            <p className="text-muted-foreground">No active queue for prediction.</p>
        </div>
       )
    }

    if (eta) {
      return (
        <div className="flex items-end gap-2">
          <span className="text-5xl font-bold tracking-tighter">{eta}</span>
          <span className="mb-1 text-xl font-medium text-muted-foreground">minutes</span>
        </div>
      );
    }
    
    return (
        <div className="text-center">
            <p className="text-muted-foreground">Could not calculate wait time.</p>
        </div>
    );
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">AI Estimated Wait</CardTitle>
        <Bot className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex h-full flex-col items-center justify-center pb-6">
        <div className="flex h-full flex-grow items-center justify-center">
            {renderContent()}
        </div>
      </CardContent>
    </Card>
  );
}
