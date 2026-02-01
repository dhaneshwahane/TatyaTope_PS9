import { Stethoscope } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2" aria-label="MediQueue Home">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
        <Stethoscope className="h-6 w-6 text-primary" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        MediQueue
      </h1>
    </div>
  );
}
