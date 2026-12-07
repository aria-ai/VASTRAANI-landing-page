import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { featuredCollection } from "../../data/collectionPages";
import { getCollectionVideo } from "../../utils/imageUtils";
import { cdnImage } from "../../utils/imageCdn";

/**
 * FeaturedCollectionLink — "story bubble" pill on the home hero that opens the
 * featured collection page. Change which collection by editing
 * `featuredCollection` in src/data/collectionPages.js.
 */
const FeaturedCollectionLink = ({ tabIndex }) => {
  const c = featuredCollection;
  if (!c) return null;

  // Thumbnail: the gallery video's first frame (falls back to photo 1)
  const thumb = c.media?.galleryVideo
    ? getCollectionVideo(c.id, c.media.galleryVideo, c.collectionName).poster
    : `/collections/${c.collectionName}/${c.id}/1.webp`;

  return (
    <Link
      to={`/collections/${c.slug}`}
      tabIndex={tabIndex}
      className="group inline-flex items-center gap-3 pl-1.5 pr-5 py-1.5 rounded-full bg-black/30 hover:bg-black/45 backdrop-blur-md border border-white/25 hover:border-gold-400/70 shadow-lg transition-colors"
      aria-label={`View the featured collection: ${c.name}`}
    >
      {/* Rotating story ring */}
      <span className="relative flex-shrink-0 w-12 h-12 md:w-14 md:h-14">
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, #f2c16b, #bfe3f5, #f7d89d, #7fb8dc, #f2c16b)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        <span className="absolute inset-[3px] rounded-full overflow-hidden bg-neutral-900 ring-2 ring-black/40">
          <img
            src={cdnImage(thumb, { w: 128 })}
            alt=""
            className="w-full h-full object-cover scale-125 group-hover:scale-150 transition-transform duration-500"
          />
        </span>
      </span>

      <span className="text-left leading-tight">
        <span className="block text-[10px] md:text-xs tracking-[0.25em] uppercase text-gold-300">
          New · Featured Collection
        </span>
        <span className="block font-serif text-lg md:text-xl font-semibold text-cream-50">
          {c.name} ❄️
        </span>
      </span>

      <span className="ml-1 text-gold-400 text-xl transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Link>
  );
};

export default FeaturedCollectionLink;
