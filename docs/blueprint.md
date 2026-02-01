# **App Name**: MediQueue

## Core Features:

- Real-time Status Updates: Display real-time status of the clinic, including whether the clinic is open, current token number, and total tokens issued. This data is synced with Firebase Realtime Database.
- Patient Queue Management: Display a real-time list of patients in the queue, synced with Firebase Realtime Database. Includes names and arrival times.
- Custom Hook for Data Sync: Implement a custom hook (`useClinicData`) that automatically syncs and updates the UI with data from the `/status` and `/queue` paths in Firebase Realtime Database.
- Patient ETA Prediction: Use AI to predict the estimated time for the current patient to be seen using current tokens and queue length. Requires a tool that weighs available medical resources.

## Style Guidelines:

- Primary color: Medical Blue (#1e90ff) for a clean and professional feel.
- Background color: Light blue (#e6f7ff) to provide a calm and inviting backdrop.
- Accent color: Sky Blue (#87ceeb) to highlight important elements and CTAs.
- Body and headline font: 'Inter', a sans-serif font, for a modern and readable interface.
- Use Lucide React icons to represent different functions and data points.
- Employ a clean and responsive layout with Tailwind CSS for various screen sizes.
- Use Framer Motion for subtle animations to enhance user experience and provide visual feedback.