import { useSyncExternalStore } from 'react';

const query = typeof window === 'undefined' ? null : window.matchMedia('(max-width: 800px)');
let small = query?.matches;

const subscribe = (change) => {
  const check = () => {
    // Turning a phone sideways to watch in full screen must not rebuild the page and stop the film
    if (document.fullscreenElement || small === query.matches) return;
    small = query.matches;
    change();
  };
  check();
  query.addEventListener('change', check);
  document.addEventListener('fullscreenchange', check);
  return () => {
    query.removeEventListener('change', check);
    document.removeEventListener('fullscreenchange', check);
  };
};

/** True on phones and small tablets, matching the 800px breakpoint in site.css.
    The pages written at build time use the phone version. */
export const useSmallScreen = () => useSyncExternalStore(subscribe, () => small, () => true);
