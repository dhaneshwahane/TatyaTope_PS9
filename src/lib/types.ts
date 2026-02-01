export interface ClinicStatus {
  isOpen: boolean;
  currentToken: number;
  totalTokens: number;
}

export interface Patient {
  id: string;
  name: string;
  phone?: string;
  arrivalTime: string;
  token: number;
}

export interface Queue {
  [key: string]: Omit<Patient, 'id'>;
}

export interface Leave {
  id: string; // The date in YYYY-MM-DD format
  date: string; 
}
