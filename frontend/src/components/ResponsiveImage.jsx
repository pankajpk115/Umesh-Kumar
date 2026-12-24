import React from 'react';
import images from '../data/images.json';
import { variantPath, variantWidths } from '../utils/imageWidths';

/**
 * Loads the smallest WebP that still looks sharp in the box it fills.
 *
 * boxRatio: width / height of the (object-cover) box
 * boxWidths: [[media query or null, box width in vw], ...], widest screen first
 *
 * Images missing from data/images.json are shown as they are.
 */
const ResponsiveImage = ({ src, alt, boxRatio, boxWidths, ...props }) => {
    const size = images[src];
    if (!size) return <img src={src} alt={alt} loading="lazy" decoding="async" {...props} />;

    const [width, height] = size;
    // A wide image covering a tall box is drawn wider than the box itself
    const cover = Math.max(1, width / height / boxRatio);
    const widths = variantWidths(width);

    return (
        <img
            // sizes/srcSet go before src so browsers never start on the fallback
            sizes={boxWidths
                .map(([media, vw]) => `${media ? `${media} ` : ''}${Math.ceil(vw * cover)}vw`)
                .join(', ')}
            srcSet={widths.map((w) => `${encodeURI(variantPath(src, w))} ${w}w`).join(', ')}
            src={encodeURI(variantPath(src, widths[widths.length - 1]))}
            alt={alt}
            loading="lazy"
            decoding="async"
            {...props}
        />
    );
};

export default ResponsiveImage;
