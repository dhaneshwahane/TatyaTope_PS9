'use client';
import {useState, useEffect} from 'react';
import {
  CollectionReference,
  Query,
  onSnapshot,
  FirestoreError
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


export function useCollection<T>(ref: CollectionReference<T> | Query<T> | null) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!ref) {
      setData([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        const result: T[] = [];
        snapshot.forEach((doc) => {
          result.push({id: doc.id, ...doc.data()} as T);
        });
        setData(result);
        setLoading(false);
      },
      (err: FirestoreError) => {
        if (err.code === 'permission-denied') {
          let path = 'unknown query path';
          if ('path' in ref) {
            path = (ref as CollectionReference).path;
          }
          errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: path,
            operation: 'list',
          }));
        }
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [ref]);

  return {data, loading, error};
}
