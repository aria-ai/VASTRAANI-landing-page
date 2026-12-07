import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionTemplate,
} from "framer-motion";
import { useState, useEffect } from "react";
import FeaturedCollectionLink from "../ui/FeaturedCollectionLink";
import { hero } from "../../data/content";
import { homePageImages } from "../../data/homePageImages";
import { cdnImage, backgroundWidth } from "../../utils/imageCdn";

// ─── Config ──────────────────────────────────────────────────────────────────
const SLIDE_DURATION_MS = 5000; // how long each image shows
const FADE_DURATION_S = 1.8; // crossfade transition length

// ─── Background Slideshow ────────────────────────────────────────────────────
// Hero photos are portrait (~9:16)
const HERO_IMAGE_ASPECT = 9 / 16;

const HeroSlideshow = () => {
  const [current, setCurrent] = useState(0);
  // One size per visit, sized to this screen
  const [slides] = useState(() => {
    const w = backgroundWidth({ imageAspect: HERO_IMAGE_ASPECT });
    return homePageImages.map((src) => cdnImage(src, { w }));
  });

  // Warm the cache for the next slide so the crossfade never shows a blank
  useEffect(() => {
    if (slides.length <= 1) return;
    const next = new Image();
    next.src = slides[(current + 1) % slides.length];
  }, [current, slides]);

  useEffect(() => {
    if (homePageImages.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % homePageImages.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 z-0">
      {/* Render all images stacked — only current one is visible */}
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: FADE_DURATION_S, ease: "easeInOut" }}
        >
          {/* Subtle Ken Burns scale drift on each slide */}
          <motion.div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${slides[current]})` }}
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{
              duration: SLIDE_DURATION_MS / 1000 + FADE_DURATION_S,
              ease: "linear",
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Gradient overlay — always present, keeps text legible */}
      <div className="absolute inset-0 bg-gradient-to-b from-burgundy-900/55 via-burgundy-900/35 to-burgundy-900/70 z-10" />
    </div>
  );
};

// ─── Hero ─────────────────────────────────────────────────────────────────────
const Hero = () => {
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  // Logo moves from centre to top-left header position on scroll
  const logoScale = useTransform(scrollY, [0, 200], [1, 0.23]);
  const logoXPercent = useTransform(scrollY, [0, 200], [0, -44]);
  const logoYPercent = useTransform(scrollY, [0, 200], [0, -28]);
  const logoX = useMotionTemplate`calc(-50% + ${logoXPercent}vw)`;
  const logoY = useMotionTemplate`calc(-50% + ${logoYPercent}vh)`;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (href) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Crossfade background slideshow */}
      <HeroSlideshow />

      {/* Animated Logo — transitions from centre to header on scroll */}
      <motion.img
        src={cdnImage(hero.logo, { w: 640 })}
        alt="Vastraani"
        className="fixed top-1/3 left-1/2 z-50 h-40 md:h-48 lg:h-64 w-auto pointer-events-none"
        style={{ scale: logoScale, x: logoX, y: logoY }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      />

      {/* Content — sits above the slideshow */}
      <div className="relative z-20 text-center px-4 max-w-4xl mx-auto">
        {/* Invisible twin of the featured row below — balances its height so the
            vertically-centred text stays where it was under the pinned logo */}
        <div className="invisible" aria-hidden="true">
          <FeaturedCollectionLink tabIndex={-1} className="border-t" />
        </div>

        {/* Spacer for logo */}
        <div className="h-40 md:h-48 lg:h-64 mb-6 md:mb-8" />

        <motion.p
          className="text-xl md:text-2xl lg:text-3xl text-gold-400 font-serif italic mb-4 md:mb-6"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          {hero.subtitle}
        </motion.p>

        <motion.p
          className="text-lg md:text-xl lg:text-2xl xl:text-3xl text-cream-100 mb-8 md:mb-12 max-w-2xl mx-auto leading-relaxed tracking-wide"
          style={{ fontFamily: "'Lora', serif" }}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          {hero.description}
        </motion.p>

        {/* Call to action: all collections (scrolls down) + featured collection
            (its own page), joined into one block */}
        <motion.div
          className="mx-auto w-full max-w-sm md:max-w-md rounded-2xl overflow-hidden shadow-2xl ring-1 ring-gold-400/50"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        >
          <FeaturedCollectionLink className="border-t border-gold-400/40" />
          <button
            onClick={() => scrollToSection(hero.ctaAction)}
            className="w-full py-4 bg-gold-600 hover:bg-gold-700 text-white text-base md:text-lg font-medium uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
          >
            {hero.ctaText}
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
