import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { featuredCollection } from "../../data/collectionPages";
import { getCollectionVideo } from "../../utils/imageUtils";
import { cdnImage } from "../../utils/imageCdn";

/**
 * FeaturedCollectionLink — the "Explore featured" row of the hero CTA.
 * Story-bubble thumbnail with a rotating ring, a shimmer that sweeps across
 * every few seconds, and an arrow. Opens the featured collection page in a
 * new tab (the home page stays open behind it).
 *
 * Change which collection by editing `featuredCollection` in
 * src/data/collectionPages.js.
 */
const FeaturedCollectionLink = ({ tabIndex, className = "" }) => {
  const c = featuredCollection;
  if (!c) return null;

  // Thumbnail: the gallery video's first frame (falls back to photo 1)
  const thumb = c.media?.galleryVideo
    ? getCollectionVideo(c.id, c.media.galleryVideo, c.collectionName).poster
    : `/collections/${c.collectionName}/${c.id}/1.webp`;

  return (
    <Link
      to={`/collections/${c.slug}`}
      target="_blank"
      rel="noopener"
      tabIndex={tabIndex}
      className={`group relative flex items-center gap-4 px-4 md:px-5 py-3 overflow-hidden bg-neutral-950/70 hover:bg-neutral-950/85 backdrop-blur-md transition-colors ${className}`}
      aria-label={`Explore the featured collection: ${c.name} (opens in a new tab)`}
    >
      {/* Shimmer sweep */}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent"
        animate={{ x: ["0%", "450%"] }}
        transition={{
          duration: 1.6,
          ease: "easeInOut",
          repeat: Infinity,
          repeatDelay: 3.5,
        }}
      />

      {/* Story bubble with rotating ring */}
      <span className="relative flex-shrink-0 w-14 h-14 md:w-16 md:h-16">
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, #f2c16b, #bfe3f5, #f7d89d, #7fb8dc, #f2c16b)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        <span className="absolute inset-[3px] rounded-full overflow-hidden bg-neutral-900 ring-2 ring-neutral-950">
          <img
            src={cdnImage(thumb, { w: 160 })}
            alt=""
            className="w-full h-full object-cover scale-125 group-hover:scale-150 transition-transform duration-500"
          />
        </span>
      </span>

      {/* Label */}
      <span className="relative flex-1 text-left leading-tight">
        <span className="flex items-center gap-2 text-[11px] md:text-xs tracking-[0.25em] uppercase text-gold-300">
          Featured
          <span className="px-1.5 py-0.5 rounded-sm bg-sky-200/90 text-neutral-950 text-[9px] md:text-[10px] tracking-[0.15em] font-semibold">
            NEW
          </span>
        </span>
        <span className="block mt-1 font-serif text-xl md:text-2xl font-semibold text-cream-50">
          {c.name} ❄️
        </span>
      </span>

      <span className="relative text-gold-400 text-2xl transition-transform duration-300 group-hover:translate-x-1.5">
        →
      </span>
    </Link>
  );
};

export default FeaturedCollectionLink;
