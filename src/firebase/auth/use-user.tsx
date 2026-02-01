'use client';

import {useEffect, useState} from 'react';
import {User, onIdTokenChanged} from 'firebase/auth';
import {useAuth} from '../provider';

export const useUser = () => {
  const auth = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(
      auth,
      (newUser) => {
        setUser(newUser);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [auth]);

  return {user, loading, error};
};
