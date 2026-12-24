import images from '../../data/images.json';
import { variantPath, variantWidths } from '../../utils/imageWidths';

/** The optimised file for a picture: the largest one, or the smallest for previews */
export const fileFor = (src, small) => {
  const size = images[src];
  return size ? encodeURI(variantPath(src, variantWidths(size[0]).at(small ? 0 : -1))) : src;
};
