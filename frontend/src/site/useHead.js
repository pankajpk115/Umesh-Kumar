import { useEffect } from 'react';
import { headFor } from './meta';

/** Keeps the title and link tags right while visitors move between pages */
export const useHead = (pathname) => {
  useEffect(() => {
    const { title, tags } = headFor(pathname);
    document.title = title;
    document.head.querySelectorAll('[data-page]').forEach((el) => el.remove());
    tags.forEach(([name, attributes]) => {
      const el = document.createElement(name);
      Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
      el.dataset.page = '';
      document.head.append(el);
    });
  }, [pathname]);
};
