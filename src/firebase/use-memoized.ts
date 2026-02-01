import {useMemo, useEffect, useRef} from 'react';
import {dequal} from 'dequal';

export function useMemoized<T>(value: T): T {
  const ref = useRef<T>(value);
  if (!dequal(ref.current, value)) {
    ref.current = value;
  }
  return ref.current;
}

export function useMemoFirebase<T>(
  factory: () => T,
  deps: React.DependencyList
): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps.map(useMemoized));
}
