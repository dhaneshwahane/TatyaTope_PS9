'use client';

import {useEffect} from 'react';
import {errorEmitter} from '@/firebase/error-emitter';

export function FirebaseErrorListener() {
  useEffect(() => {
    const handleError = (error: Error) => {
      // In a real app, you might send this to a logging service
      // For this prototype, we'll throw it to make it visible in the Next.js dev overlay
      console.error('Caught a Firebase permission error:', error);
      // Throwing the error will make it appear in the Next.js error overlay
      // This is useful for debugging security rules during development
      throw error;
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  return null;
}
