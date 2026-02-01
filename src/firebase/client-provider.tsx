'use client';
import {ReactNode, useMemo} from 'react';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
import {app} from './config';
import {FirebaseProvider} from './provider';

export function FirebaseClientProvider({children}: {children: ReactNode}) {
  const firebaseContextValue = useMemo(() => {
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    return {app, auth, firestore};
  }, []);

  return <FirebaseProvider value={firebaseContextValue}>{children}</FirebaseProvider>;
}
