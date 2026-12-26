import { useSyncExternalStore } from 'react';

/** A hook that follows a media query. The pages written at build time use the phone version. */
const followed = (media) => {
  const query = typeof window === 'undefined' ? null : window.matchMedia(media);
  let matches = query?.matches;

  const subscribe = (change) => {
    const check = () => {
      // Turning a phone sideways to watch in full screen must not rebuild the page and stop the film
      if (document.fullscreenElement || matches === query.matches) return;
      matches = query.matches;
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

  return () => useSyncExternalStore(subscribe, () => matches, () => true);
};

/** True on phones and small tablets, matching the 800px breakpoint in site.css */
export const useSmallScreen = followed('(max-width: 800px)');

/** Also true on a phone held sideways, which is too short to pin a section to the screen */
export const useSmallOrShortScreen = followed('(max-width: 800px), (max-height: 500px)');
