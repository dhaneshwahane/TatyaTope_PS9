"use client";
import { useState, useEffect } from "react";
import { ref, onValue } from "firebase/database";
import { database } from "@/lib/firebase";
import type { ClinicStatus, Patient, Queue } from "@/lib/types";

export function useClinicData() {
    const [status, setStatus] = useState<ClinicStatus | null>(null);
    const [queue, setQueue] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        let statusLoaded = false;
        let queueLoaded = false;

        const checkAllLoaded = () => {
            if (statusLoaded && queueLoaded) {
                setLoading(false);
            }
        };

        const statusRef = ref(database, 'status');
        const queueRef = ref(database, 'queue');

        const unsubscribeStatus = onValue(statusRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setStatus(data);
            }
            statusLoaded = true;
            checkAllLoaded();
        }, (err) => {
            console.error("Firebase status error:", err);
            setError(err);
            setLoading(false);
        });

        const unsubscribeQueue = onValue(queueRef, (snapshot) => {
            const data: Queue = snapshot.val();
            if (data) {
                const patientList: Patient[] = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                })).sort((a, b) => a.token - b.token);
                setQueue(patientList);
            } else {
                setQueue([]);
            }
            queueLoaded = true;
            checkAllLoaded();
        }, (err) => {
            console.error("Firebase queue error:", err);
            setError(err);
            setLoading(false);
        });

        // Handle initial case where database might be empty
        setTimeout(() => {
            if (loading) {
                setLoading(false); // Failsafe to prevent infinite loading
            }
        }, 5000); // 5 second timeout

        // Clean up listeners on unmount
        return () => {
            unsubscribeStatus();
            unsubscribeQueue();
        };
    }, []);

    return { status, queue, loading, error };
}
