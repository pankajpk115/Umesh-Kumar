import { useSyncExternalStore } from 'react';

const query = typeof window === 'undefined' ? null : window.matchMedia('(max-width: 800px)');
const subscribe = (change) => {
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
};

/** True on phones and small tablets, matching the 800px breakpoint in site.css.
    The pages written at build time use the phone version. */
export const useSmallScreen = () => useSyncExternalStore(subscribe, () => query.matches, () => true);
