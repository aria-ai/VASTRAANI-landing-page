// Standalone collection pages — one entry per featured collection with its own URL.
// Rendered by src/pages/CollectionPage.jsx at /collections/:slug
// (no clash with the image folders under public/collections — those URLs are
// files deeper down, e.g. /collections/<name>/<variant>/1.webp)
//
// Photos: /collections/{collectionName}/{id}/{1,2,3...}.webp
//   (same convention as collections.js — see src/utils/imageUtils.js).
//   Drop originals in that folder, run `npm run images -- public/collections/<name>`,
//   then set imageCount.
// Videos: /collections/{collectionName}/{id}/videos/{n}.mp4 + {n}.webp poster
//   Short silent loops (720p H.264, ~2 Mbps) — played like GIFs by LoopVideo.

export const winterWhispers = {
  slug: "winter-whispers",
  id: "winter-whispers-black",
  collectionName: "winter-whispers",
  imageCount: 12,

  // Which photo / clip goes where on the page (numbers = file names above)
  media: {
    galleryVideo: 1, // twirl — first slide of the gallery
    storyImage: 5, // deer, orchids & snowflakes up close
    storyCaption: "The baby deer, blue orchids and snowfall — every detail painted by hand.",
    stylingImage: 7, // shows the black sleeveless blouse pairing
    motionVideos: [
      { n: 2, caption: "The pallu, unfurled" },
      { n: 3, caption: "Made to move with you" },
      { n: 4, caption: "Up close — every brushstroke" },
      { n: 5, caption: "Snowfall on black crepe" },
    ],
  },

  highlights: ["Hand-painted", "Natural crepe", "One of a kind", "Customizable"],

  // 1200×630 JPG shown when the link is shared (WhatsApp, Instagram DMs, etc.)
  // Injected server-side by netlify/edge-functions/link-preview.js
  ogImage: "/og/winter-whispers.jpg",

  name: "Winter Whispers",
  category: "Hand-Painted Natural Crepe Saree",
  shortDescription:
    "Our cutest baby deer, fresh orchids and dreamy snowflakes — hand-painted on a timeless black canvas.",
  price: 5499,

  story: [
    "Inspired by the quiet charm of winter, Winter Whispers brings together delicate artwork and nature's beauty on a timeless black canvas.",
    "Crafted in natural crepe, this saree features an intricately hand-painted baby deer surrounded by beautiful blue orchids, delicate foliage and tiny snowflake-inspired motifs. The scattered white detailing creates a subtle snowfall effect, adding depth and a beautiful winter-inspired touch to the black base.",
    "The statement pallu brings the entire artwork together, making this saree a distinctive piece of wearable art.",
  ],

  details: [
    { label: "Fabric", value: "Natural Crepe" },
    { label: "Base Colour", value: "Black" },
    {
      label: "Artwork",
      value:
        "Hand-painted baby deer, blue orchids, foliage and snowflake-inspired detailing",
    },
    { label: "Design", value: "Statement hand-painted pallu" },
    { label: "Technique", value: "Detailed hand painting" },
  ],

  styling: [
    {
      label: "Blouse",
      value:
        "A black sleeveless blouse, a deep-back blouse or a contrasting icy-blue blouse.",
    },
    {
      label: "Jewellery",
      value:
        "Silver oxidised jewellery, delicate statement earrings or minimal silver accents.",
    },
    { label: "Footwear", value: "Black, silver or metallic heels." },
    {
      label: "Occasion",
      value:
        "Winter gatherings, festive evenings, intimate celebrations and special occasions.",
    },
  ],

  customization: {
    heading: "Make it uniquely yours",
    text: "We offer customization in saree colours, design elements, and hand-painted artwork colour combinations to suit your personal preferences and requirements. Every detail can be thoughtfully tailored to reflect your style.",
    signoff: "At d_vastraani, your imagination inspires our art. 🌸",
  },

  orderInfo: [
    "Customization is available on request, subject to design feasibility.",
    "Each saree is individually hand-painted.",
    "Made-to-order production time: minimum 20 days.",
    "Shipping time is additional to the making period.",
  ],

  care: [
    "Dry cleaning recommended.",
    "Normal wash with washing liquid is preferable.",
    "Handle the painted areas gently.",
    "Avoid harsh chemicals and direct perfume application on the artwork.",
    "Iron on a low setting from the reverse side, using a protective cloth.",
  ],

  note: "As every piece is hand-painted, minor variations in the artwork may occur. These details make each saree unique.",

  enquiryMessage: `Hi! I'm interested in the *Winter Whispers* hand-painted natural crepe saree (₹5,499).

Could you please share availability and ordering details?`,
  customizationMessage: `Hi! I love the *Winter Whispers* saree and would like to discuss a customized version (colours / design elements).

Could you please help me with the options?`,
};

export const collectionPages = {
  [winterWhispers.slug]: winterWhispers,
};

// The collection promoted on the home page hero
export const featuredCollection = winterWhispers;

// Card shape used by the Collections hub on the home page.
// pagePath makes the card open the product page instead of the modal.
export const winterWhispersCollections = [
  {
    id: winterWhispers.id,
    collectionName: winterWhispers.collectionName,
    title: winterWhispers.name,
    subtitle: "Black Natural Crepe",
    tagline: winterWhispers.shortDescription,
    price: winterWhispers.price,
    imageCount: winterWhispers.imageCount,
    pagePath: `/collections/${winterWhispers.slug}`,
  },
];
