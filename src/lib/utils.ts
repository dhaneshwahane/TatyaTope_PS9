import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format as formatDate } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTime(timeValue: any): string {
  if (!timeValue) return "N/A";
  try {
    // Handle Firestore Timestamp object or ISO string
    const date = timeValue.toDate ? timeValue.toDate() : new Date(timeValue);
    if (isNaN(date.getTime())) {
      return "Invalid Date";
    }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (error) {
    return "Invalid Date";
  }
}

export function formatDateToYYYYMMDD(date: Date): string {
  return formatDate(date, 'yyyy-MM-dd');
}
