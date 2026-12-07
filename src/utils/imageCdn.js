/**
 * Netlify Image CDN helpers
 * https://docs.netlify.com/build/image-cdn/overview/
 *
 * In production every image goes through /.netlify/images, which resizes it,
 * picks the best format the browser supports (AVIF/WebP), and caches the result
 * at the edge. The originals in /public stay untouched.
 *
 * `vite dev` / `vite preview` have no /.netlify/images endpoint, so outside a
 * production build the original path is returned. Use `netlify dev` to test
 * the CDN locally.
 */

const CDN_ENABLED = import.meta.env.PROD;
const DEFAULT_QUALITY = 75;

/**
 * URL for one resized version of an image.
 * @param {string} src  - Site-relative path ("/collections/...") or allowed remote URL
 * @param {object} opts - { w: width px, h: height px, q: quality 1-100, fit: "contain"|"cover"|"fill" }
 */
export const cdnImage = (src, { w, h, q = DEFAULT_QUALITY, fit } = {}) => {
  if (!CDN_ENABLED || !src) return src;
  const params = new URLSearchParams({ url: src });
  if (w) params.set("w", String(w));
  if (h) params.set("h", String(h));
  if (fit) params.set("fit", fit);
  params.set("q", String(q));
  return `/.netlify/images?${params.toString()}`;
};

/**
 * srcset string so the browser downloads only the size it needs.
 * Pair with a `sizes` attribute describing how wide the image is rendered.
 */
export const cdnSrcSet = (src, widths, opts = {}) => {
  if (!CDN_ENABLED || !src) return undefined;
  return widths.map((w) => `${cdnImage(src, { ...opts, w })} ${w}w`).join(", ");
};

/**
 * Ready-made props for an <img>. srcSet/sizes come before src on purpose:
 * spread order is attribute order, and a browser may start fetching as soon
 * as src is set — this way it picks from the srcset instead of the largest file.
 */
export const responsiveImage = (src, { widths, sizes, ...opts }) => ({
  srcSet: cdnSrcSet(src, widths, opts),
  sizes: CDN_ENABLED ? sizes : undefined,
  src: cdnImage(src, { ...opts, w: widths[widths.length - 1] }),
});

/**
 * Width presets per layout slot. Widths are in device pixels, so they cover
 * 2-3x phone screens without shipping the full original.
 */
export const IMAGE_PRESETS = {
  // Collection cards: full width on phones, 1/2 on tablet, 1/3 on desktop
  card: {
    widths: [400, 640, 960],
    sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  },
  // Fullscreen modal / product gallery main image
  gallery: {
    widths: [640, 960, 1280, 1600],
    sizes: "(min-width: 1024px) 50vw, 100vw",
  },
  modal: {
    widths: [640, 960, 1280, 1600],
    sizes: "(min-width: 768px) 70vw, 100vw",
  },
  thumb: {
    widths: [160, 240],
    sizes: "80px",
  },
  // About-section photo: half width on desktop, full width below
  about: {
    widths: [480, 800, 1200],
    sizes: "(min-width: 1024px) 50vw, 100vw",
  },
};

/**
 * Pick one width for a `background-size: cover` image (CSS can't use srcset).
 * Cover fills the viewport width or height, whichever needs more pixels;
 * imageAspect = image width / height. Rounded up to a fixed bucket so
 * visitors share cached variants.
 */
export const backgroundWidth = ({
  imageAspect = 1,
  buckets = [640, 960, 1280, 1600, 2000],
} = {}) => {
  if (typeof window === "undefined") return buckets[buckets.length - 1];
  const cssWidth = Math.max(window.innerWidth, window.innerHeight * imageAspect);
  const needed = cssWidth * (window.devicePixelRatio || 1);
  return buckets.find((b) => b >= needed) ?? buckets[buckets.length - 1];
};
