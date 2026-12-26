import { useEffect, useState } from 'react';
import { apiService } from '../api/api';
import images from '../data/images.json';
import { MEDIA, allWork } from './data';

const TYPES = { 'motion-graphic': 'motion', '3d': '3d', 'graphic-designing': 'design', 'camera-handling': 'camera' };
const KINDS = { motion: 'Motion graphics', '3d': '3D', design: 'Graphic design', camera: 'Camera work' };

const known = new Set(allWork.flatMap((w) => [w.src, w.video]).filter(Boolean));

const fromApi = (item) => {
  const src = item.thumbnail || item.imgUrl;
  const type = TYPES[item.category?.toLowerCase()];
  const film = item.embedUrl;
  if (!src || !type || known.has(src) || known.has(film)) return null;
  if (film && !film.startsWith(MEDIA)) return null; // only films from our own storage
  const size = images[src];
  return {
    type,
    kind: KINDS[type],
    title: item.title || KINDS[type],
    src,
    ...(film && { video: film }),
    ratio: size ? size[0] / size[1] : 16 / 9,
  };
};

// The list ships with the page, so work shows at once even while the backend
// wakes up. Anything new in videos.json is then added to the end.
export const useWork = () => {
  const [work, setWork] = useState(allWork);

  useEffect(() => {
    let active = true;
    apiService.videos
      .getAll()
      .then(({ data = [] }) => {
        const extra = data.map(fromApi).filter(Boolean);
        if (active && extra.length) setWork([...allWork, ...extra]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return work;
};
