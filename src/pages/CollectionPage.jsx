import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Container from "../components/layout/Container";
import Section from "../components/layout/Section";
import Footer from "../components/sections/Footer";
import LoopVideo from "../components/ui/LoopVideo";
import { collectionPages } from "../data/collectionPages";
import { getCollectionImages, getCollectionImage, getCollectionVideo } from "../utils/imageUtils";
import { cdnImage, responsiveImage, IMAGE_PRESETS } from "../utils/imageCdn";
import { createWhatsAppLink, openWhatsApp } from "../utils/whatsapp";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6 },
};

// Faint scattered "snowfall" dots for the dark sections
const SNOWFALL_BG = {
  backgroundImage:
    "radial-gradient(1.5px 1.5px at 12% 18%, rgba(255,255,255,.55) 50%, transparent 51%)," +
    "radial-gradient(1px 1px at 34% 72%, rgba(255,255,255,.45) 50%, transparent 51%)," +
    "radial-gradient(2px 2px at 58% 28%, rgba(255,255,255,.35) 50%, transparent 51%)," +
    "radial-gradient(1px 1px at 76% 84%, rgba(255,255,255,.5) 50%, transparent 51%)," +
    "radial-gradient(1.5px 1.5px at 88% 12%, rgba(255,255,255,.4) 50%, transparent 51%)," +
    "radial-gradient(1px 1px at 22% 52%, rgba(255,255,255,.35) 50%, transparent 51%)",
  backgroundSize: "220px 220px",
};

// ─── Small pieces ─────────────────────────────────────────────────────────────

const Eyebrow = ({ children, className = "" }) => (
  <p
    className={`text-xs tracking-[0.3em] uppercase font-medium ${
      /(^|\s)text-(gold|cream|burgundy)/.test(className) ? "" : "text-gold-600"
    } ${className}`}
  >
    {children}
  </p>
);

const Divider = () => (
  <div className="flex items-center gap-3 text-gold-500 my-6">
    <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold-500" />
    <span className="text-lg font-serif">॰</span>
    <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold-500" />
  </div>
);

const WhatsAppGlyph = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

// ─── Top bar ──────────────────────────────────────────────────────────────────

const TopBar = () => (
  <header className="fixed top-0 inset-x-0 z-50 bg-cream-50/95 backdrop-blur-md shadow-sm">
    <Container>
      <nav className="flex items-center justify-between h-16">
        <Link to="/" aria-label="Vastraani home">
          <img src={cdnImage("/vastraani_logo_only.png", { w: 160 })} alt="Vastraani" className="h-10 w-auto" />
        </Link>
        <Link
          to="/#collections"
          className="text-sm font-medium tracking-wider text-burgundy-900 hover:text-gold-600 transition-colors"
        >
          ← ALL COLLECTIONS
        </Link>
      </nav>
    </Container>
  </header>
);

// ─── Gallery (video + photos) ─────────────────────────────────────────────────

/**
 * slides: [{ type: "video", src, poster } | { type: "image", src }]
 */
const Gallery = ({ slides, alt }) => {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef(null);

  if (slides.length === 0) {
    return (
      <div className="aspect-[3/4] w-full rounded-sm bg-gradient-to-br from-neutral-900 to-neutral-800 flex flex-col items-center justify-center text-cream-200">
        <span className="text-4xl mb-3">❄</span>
        <span className="font-serif italic text-lg">Photographs coming soon</span>
      </div>
    );
  }

  const go = (next) => setIndex((next + slides.length) % slides.length);
  const slide = slides[index];

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) go(index + (dx > 0 ? 1 : -1));
  };

  return (
    <div>
      <div
        className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-neutral-900"
        onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
        style={{ touchAction: "pan-y" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {slide.type === "video" ? (
              <LoopVideo
                src={slide.src}
                poster={slide.poster}
                posterWidth={960}
                eager
                label={`${alt} in motion`}
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                {...responsiveImage(slide.src, IMAGE_PRESETS.gallery)}
                alt={`${alt} — photo ${index}`}
                className="w-full h-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {slides.length > 1 && (
          <>
            <button
              onClick={() => go(index - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-gold-400 hover:bg-black/70 backdrop-blur-sm transition-colors"
              aria-label="Previous"
            >
              ‹
            </button>
            <button
              onClick={() => go(index + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-gold-400 hover:bg-black/70 backdrop-blur-sm transition-colors"
              aria-label="Next"
            >
              ›
            </button>
            <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/50 text-cream-100 text-xs tracking-wider">
              {index + 1} / {slides.length}
            </div>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          {slides.map((s, i) => (
            <button
              key={s.src}
              onClick={() => setIndex(i)}
              className={`relative flex-shrink-0 w-16 h-20 md:w-20 md:h-24 overflow-hidden rounded-sm border-2 transition-all ${
                i === index ? "border-gold-500 opacity-100" : "border-transparent opacity-60 hover:opacity-100"
              }`}
              aria-label={s.type === "video" ? "Play video" : `Show photo ${i}`}
            >
              <img
                {...responsiveImage(s.type === "video" ? s.poster : s.src, IMAGE_PRESETS.thumb)}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
              {s.type === "video" && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white text-lg">
                  ▶
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Not found ────────────────────────────────────────────────────────────────

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-cream-50 px-6 text-center">
    <h1 className="font-serif text-4xl font-bold text-burgundy-900 mb-3">This piece isn't here</h1>
    <p className="text-burgundy-700 mb-8">It may have moved — have a look at our collections instead.</p>
    <Link to="/#collections" className="px-6 py-3 bg-burgundy-900 text-gold-400 rounded-full tracking-wider text-sm">
      VIEW COLLECTIONS
    </Link>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

const CollectionPage = () => {
  const { slug } = useParams();
  const product = collectionPages[slug];

  useEffect(() => {
    if (!product) return;
    const previous = document.title;
    document.title = `${product.name} — ${product.category} | Vastraani`;
    return () => {
      document.title = previous;
    };
  }, [product]);

  if (!product) return <NotFound />;

  const { id, collectionName, media = {} } = product;
  const photo = (n) => getCollectionImage(id, n, collectionName);
  const video = (n) => getCollectionVideo(id, n, collectionName);

  const slides = [
    ...(media.galleryVideo ? [{ type: "video", ...video(media.galleryVideo) }] : []),
    ...getCollectionImages(id, product.imageCount, collectionName).map((src) => ({ type: "image", src })),
  ];

  const inquire = () => openWhatsApp(createWhatsAppLink(product.enquiryMessage));
  const customize = () => openWhatsApp(createWhatsAppLink(product.customizationMessage));

  return (
    <div className="min-h-screen bg-cream-50">
      <TopBar />

      <main className="pt-16">
        {/* ── Product hero ─────────────────────────────────────────────── */}
        <Section variant="default" padding="md" className="!pt-6 md:!pt-12">
          <Container>
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
              {/* min-w-0: lets the thumbnail strip scroll instead of widening the grid column */}
              <motion.div
                className="min-w-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Gallery slides={slides} alt={product.name} />
              </motion.div>

              <motion.div
                className="min-w-0 lg:sticky lg:top-24"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Eyebrow className="mb-3">{product.category}</Eyebrow>
                <h1 className="font-serif text-5xl md:text-6xl font-bold text-burgundy-900 mb-4">{product.name}</h1>
                <p className="font-serif italic text-xl text-burgundy-700 leading-relaxed mb-5">
                  {product.shortDescription}
                </p>

                {product.highlights && (
                  <ul className="flex flex-wrap gap-2 mb-6">
                    {product.highlights.map((h) => (
                      <li
                        key={h}
                        className="px-3 py-1 rounded-full border border-burgundy-200 text-xs tracking-wider uppercase text-burgundy-700"
                      >
                        {h}
                      </li>
                    ))}
                  </ul>
                )}

                <p className="font-serif text-4xl font-bold text-burgundy-900 mb-1">{formatPrice(product.price)}</p>
                <p className="text-sm text-burgundy-600 mb-8">
                  Made to order · minimum 20 days to create, plus shipping
                </p>

                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <button
                    onClick={inquire}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-green-600 hover:bg-green-700 text-white font-serif font-semibold text-lg rounded-full transition-colors"
                  >
                    <WhatsAppGlyph />
                    Inquire on WhatsApp
                  </button>
                  <button
                    onClick={customize}
                    className="flex-1 px-6 py-3.5 border-2 border-burgundy-900 text-burgundy-900 hover:bg-burgundy-900 hover:text-gold-400 font-serif font-semibold text-lg rounded-full transition-colors"
                  >
                    Request Customization
                  </button>
                </div>

                <dl className="border-t border-burgundy-200 divide-y divide-burgundy-100">
                  {product.details.map((d) => (
                    <div key={d.label} className="grid grid-cols-3 gap-4 py-3">
                      <dt className="text-xs uppercase tracking-wider font-semibold text-burgundy-600 pt-0.5">{d.label}</dt>
                      <dd className="col-span-2 font-serif text-burgundy-900">{d.value}</dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </div>
          </Container>
        </Section>

        {/* ── Story + artwork close-up ─────────────────────────────────── */}
        <section className="relative py-20 md:py-28 bg-neutral-950 text-cream-100 overflow-hidden" style={SNOWFALL_BG}>
          <Container>
            <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
              <motion.div {...fadeUp}>
                <Eyebrow className="text-gold-400">The Story</Eyebrow>
                <h2 className="font-serif text-4xl md:text-5xl font-bold text-cream-50 mt-3">
                  A quiet winter, painted by hand
                </h2>
                <Divider />
                <div className="space-y-5 font-serif text-lg md:text-xl leading-relaxed text-cream-200">
                  {product.story.map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                  ))}
                </div>
              </motion.div>

              {media.storyImage && (
                <motion.figure {...fadeUp}>
                  <div className="aspect-[3/4] overflow-hidden rounded-sm shadow-2xl ring-1 ring-white/10">
                    <img
                      {...responsiveImage(photo(media.storyImage), IMAGE_PRESETS.about)}
                      alt="Close-up of the hand-painted baby deer, blue orchids and snowflakes"
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  {media.storyCaption && (
                    <figcaption className="mt-4 text-sm italic font-serif text-cream-300 text-center">
                      {media.storyCaption}
                    </figcaption>
                  )}
                </motion.figure>
              )}
            </div>
          </Container>
        </section>

        {/* ── In motion (GIF-like loops) ───────────────────────────────── */}
        {media.motionVideos?.length > 0 && (
          <Section variant="default" padding="lg">
            <Container>
              <motion.div className="text-center mb-10" {...fadeUp}>
                <Eyebrow>In Motion</Eyebrow>
                <h2 className="font-serif text-4xl md:text-5xl font-bold text-burgundy-900 mt-3">
                  See the artwork come alive
                </h2>
              </motion.div>
              {/* Swipe row on phones, grid on desktop */}
              <div className="-mx-4 px-4 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar md:mx-0 md:px-0 md:grid md:grid-cols-4 md:overflow-visible">
                {media.motionVideos.map(({ n, caption }) => {
                  const v = video(n);
                  return (
                    <figure key={n} className="snap-center flex-shrink-0 w-[70%] sm:w-[45%] md:w-auto">
                      <div className="aspect-[9/16] overflow-hidden rounded-sm bg-neutral-900 shadow-lg">
                        <LoopVideo src={v.src} poster={v.poster} label={caption} className="w-full h-full object-cover" />
                      </div>
                      <figcaption className="mt-3 text-center font-serif italic text-burgundy-700">{caption}</figcaption>
                    </figure>
                  );
                })}
              </div>
            </Container>
          </Section>
        )}

        {/* ── Styling notes ──────────────────────────────────────────────
             Phones/tablets: the look photo sits behind the notes, dimmed.
             Desktop: photo and notes side by side. */}
        <section className="relative overflow-hidden py-20 md:py-28 bg-neutral-950 lg:bg-white">
          {media.stylingImage && (
            <div className="lg:hidden absolute inset-0" aria-hidden="true">
              <img
                {...responsiveImage(photo(media.stylingImage), IMAGE_PRESETS.card)}
                alt=""
                className="w-full h-full object-cover opacity-60"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/45 to-black/80" />
            </div>
          )}

          <Container className="relative">
            <div className="grid lg:grid-cols-5 gap-10 lg:gap-14 items-center">
              {media.stylingImage && (
                <motion.div className="hidden lg:block lg:col-span-2" {...fadeUp}>
                  <div className="aspect-[3/4] overflow-hidden rounded-sm shadow-xl">
                    <img
                      {...responsiveImage(photo(media.stylingImage), IMAGE_PRESETS.about)}
                      alt={`${product.name} styled with a black sleeveless blouse`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </motion.div>
              )}
              <div className={media.stylingImage ? "lg:col-span-3" : "lg:col-span-5"}>
                <motion.div className="mb-8" {...fadeUp}>
                  <Eyebrow className="text-gold-400 lg:text-gold-600">Styling Notes</Eyebrow>
                  <h2 className="font-serif text-4xl md:text-5xl font-bold text-cream-50 lg:text-burgundy-900 mt-3">
                    How to wear it
                  </h2>
                </motion.div>
                <div className="grid sm:grid-cols-2 gap-4 lg:gap-5">
                  {product.styling.map((s, i) => (
                    <motion.div
                      key={s.label}
                      className="p-5 lg:p-6 rounded-sm border bg-black/35 border-white/15 backdrop-blur-sm lg:bg-cream-50 lg:border-burgundy-100 lg:backdrop-blur-none"
                      {...fadeUp}
                      transition={{ duration: 0.5, delay: i * 0.08 }}
                    >
                      <h3 className="font-serif text-2xl font-bold text-gold-300 lg:text-burgundy-900 mb-2">{s.label}</h3>
                      <p className="text-cream-100 lg:text-burgundy-700 leading-relaxed">{s.value}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* ── Customization ────────────────────────────────────────────── */}
        <Section variant="accent" padding="lg">
          <Container maxWidth="lg">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div {...fadeUp}>
                <Eyebrow className="text-gold-400">Customization Available</Eyebrow>
                <h2 className="font-serif text-4xl md:text-5xl font-bold text-cream-50 mt-3 mb-5">
                  {product.customization.heading}
                </h2>
                <p className="font-serif text-lg leading-relaxed text-cream-200 mb-4">{product.customization.text}</p>
                <p className="font-serif italic text-gold-300">{product.customization.signoff}</p>
                <button
                  onClick={customize}
                  className="mt-8 px-7 py-3.5 bg-gold-500 hover:bg-gold-400 text-burgundy-950 font-serif font-semibold text-lg rounded-full transition-colors"
                >
                  Discuss your version
                </button>
              </motion.div>

              <motion.div className="p-8 bg-white/5 border border-white/15 rounded-sm" {...fadeUp}>
                <h3 className="text-xs uppercase tracking-[0.25em] font-semibold text-gold-400 mb-5">Order Information</h3>
                <ul className="space-y-3">
                  {product.orderInfo.map((line) => (
                    <li key={line} className="flex gap-3 text-cream-100">
                      <span className="text-gold-400">•</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </Container>
        </Section>

        {/* ── Care + note ──────────────────────────────────────────────── */}
        <Section variant="cream" padding="lg">
          <Container maxWidth="md">
            <motion.div {...fadeUp}>
              <div className="text-center mb-10">
                <Eyebrow>Care Instructions</Eyebrow>
                <h2 className="font-serif text-4xl font-bold text-burgundy-900 mt-3">Keeping the artwork alive</h2>
              </div>
              <ul className="space-y-3 max-w-xl mx-auto">
                {product.care.map((line) => (
                  <li key={line} className="flex gap-3 text-burgundy-800">
                    <span className="text-gold-600">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-10 text-center font-serif italic text-burgundy-700 max-w-xl mx-auto">
                <span className="not-italic font-semibold">Please note:</span> {product.note}
              </p>
            </motion.div>
          </Container>
        </Section>

        {/* ── Sign-off ─────────────────────────────────────────────────── */}
        <Section variant="default" padding="md">
          <Container maxWidth="md">
            <motion.div className="text-center" {...fadeUp}>
              <p className="font-serif text-2xl md:text-3xl font-bold text-burgundy-900">
                दि VASTRAANI <span className="text-gold-500">|</span> Divinity to Design
              </p>
              <p className="font-serif italic text-xl text-burgundy-700 mt-2">Wear art. Celebrate individuality.</p>
              <button
                onClick={inquire}
                className="mt-8 inline-flex items-center gap-2 px-7 py-3.5 bg-green-600 hover:bg-green-700 text-white font-serif font-semibold text-lg rounded-full transition-colors"
              >
                <WhatsAppGlyph />
                Order {product.name}
              </button>
            </motion.div>
          </Container>
        </Section>

        <Footer />
      </main>

      {/* Mobile sticky buy bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-cream-50/95 backdrop-blur-md border-t border-burgundy-100 px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-burgundy-600 leading-none mb-1">{product.name}</p>
          <p className="font-serif text-xl font-bold text-burgundy-900 leading-none">{formatPrice(product.price)}</p>
        </div>
        <button
          onClick={inquire}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white font-serif font-semibold rounded-full"
        >
          <WhatsAppGlyph className="w-4 h-4" />
          Inquire
        </button>
      </div>
      {/* Spacer so the sticky bar never covers the footer */}
      <div className="lg:hidden h-16" />
    </div>
  );
};

export default CollectionPage;
