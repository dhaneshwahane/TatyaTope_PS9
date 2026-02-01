"use client";

import { motion } from "framer-motion";
import { useClinicData } from "@/hooks/use-clinic-data";
import { ClinicStatusCard } from "@/components/clinic-status";
import { PatientQueue } from "@/components/patient-queue";
import { ETAPrediction } from "@/components/eta-prediction";
import { Logo } from "@/components/logo";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { status, queue, loading, error } = useClinicData();

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="text-center text-destructive">
          <h2 className="text-2xl font-bold">Error</h2>
          <p>Could not connect to the database.</p>
          <p className="text-sm text-muted-foreground">Please check your Firebase configuration and network connection.</p>
        </div>
      </div>
    );
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };
  
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <Logo />
        </header>

        <motion.div 
          className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={cardVariants} className="lg:col-span-2">
            {status && <ClinicStatusCard status={status} />}
          </motion.div>
          
          <motion.div variants={cardVariants}>
            {status && <ETAPrediction status={status} queueLength={queue.length} />}
          </motion.div>
          
          <motion.div variants={cardVariants} className="lg:col-span-3">
            <PatientQueue queue={queue} currentToken={status?.currentToken ?? 0} />
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-8 w-40" />
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          <Skeleton className="h-64 rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-96 rounded-xl lg:col-span-3" />
        </div>
      </div>
    </div>
  );
}
