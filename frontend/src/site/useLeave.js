import { useEffect, useRef } from 'react';

/**
 * Calls onLeave once a film has been left: less than half of its height is on screen,
 * or its section no longer reaches the middle of the screen. Only counts what the
 * visitor has seen, so a film started at the edge of the screen keeps going. A film in
 * full screen is never left, even when turning the phone moves the page behind it.
 */
export const useLeave = (ref, onLeave) => {
  const leave = useRef(onLeave);
  leave.current = onLeave;

  useEffect(() => {
    const film = ref.current;
    const section = film.closest('section');
    let observers = [];

    const watch = () => {
      observers.forEach((o) => o.disconnect());
      observers = [];
      if (document.fullscreenElement) return;
      let seen = false;
      let held = false; // the section has reached the middle of the screen
      const inView = new IntersectionObserver((entries) => {
        const { intersectionRect, boundingClientRect: box } = entries[entries.length - 1];
        if (document.fullscreenElement) return;
        // Height only: a carousel may still be sliding or wiping the film in from the side
        if (intersectionRect.height >= box.height * 0.5) seen = true;
        else if (seen || box.bottom <= 0 || box.top >= window.innerHeight) leave.current?.();
      }, { threshold: [0, 0.25, 0.49, 0.75] });
      const inMiddle = new IntersectionObserver((entries) => {
        if (document.fullscreenElement) return;
        if (entries[entries.length - 1].isIntersecting) held = true;
        else if (held) leave.current?.();
      }, { rootMargin: '-49.5% 0px' });
      inView.observe(film);
      if (section) inMiddle.observe(section);
      observers = [inView, inMiddle];
    };
    watch();
    document.addEventListener('fullscreenchange', watch);
    return () => {
      observers.forEach((o) => o.disconnect());
      document.removeEventListener('fullscreenchange', watch);
    };
  }, [ref]);
};
