import { useEffect, useRef, useState } from "react";
import { cdnImage } from "../../utils/imageCdn";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * LoopVideo — a silent, looping, inline video that behaves like a GIF
 * (but at a fraction of a GIF's size).
 *
 * - muted + playsInline: required for autoplay on iOS / Instagram's in-app browser
 * - Plays only while on screen, pauses when scrolled away (saves data + battery)
 * - Off-screen videos don't download until they come near the viewport
 * - Poster (first frame) shows instantly, and stays if autoplay is blocked
 *   (e.g. iPhone Low Power Mode) or the visitor prefers reduced motion
 *
 * Videos are plain static files — Netlify serves them from its CDN but does
 * not resize them, so they're pre-encoded small (720p H.264, no audio).
 */
const LoopVideo = ({ src, poster, posterWidth = 720, eager = false, className = "", label }) => {
  const ref = useRef(null);
  const [nearViewport, setNearViewport] = useState(eager);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = prefersReducedMotion();

    // Start fetching a little before it scrolls into view
    const loader = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          loader.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    // Play only while visible
    const player = new IntersectionObserver(
      ([entry]) => {
        if (reduced) return;
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    loader.observe(el);
    player.observe(el);
    return () => {
      loader.disconnect();
      player.disconnect();
    };
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      poster={cdnImage(poster, { w: posterWidth })}
      src={nearViewport ? src : undefined}
      preload={nearViewport ? "auto" : "none"}
      muted
      loop
      playsInline
      autoPlay={!prefersReducedMotion()}
      disablePictureInPicture
      aria-label={label}
    />
  );
};

export default LoopVideo;
