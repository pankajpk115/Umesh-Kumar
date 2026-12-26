import { useEffect, useState } from 'react';

/** True while at least `amount` (0 to 1) of the element is on screen. A film in full
    screen counts as on screen, even when turning the phone moves the page behind it. */
export const useOnScreen = (ref, amount = 0.6) => {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    let observer;
    const watch = () => {
      observer?.disconnect();
      if (document.fullscreenElement) return;
      observer = new IntersectionObserver((entries) => {
        setOn(entries[entries.length - 1].intersectionRatio >= amount - 0.01);
      }, { threshold: amount });
      observer.observe(el);
    };
    watch();
    document.addEventListener('fullscreenchange', watch);
    return () => {
      observer?.disconnect();
      document.removeEventListener('fullscreenchange', watch);
    };
  }, [ref, amount]);

  return on;
};
