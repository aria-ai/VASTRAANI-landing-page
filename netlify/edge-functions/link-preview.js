/**
 * Link previews (WhatsApp, Instagram DMs, Facebook, iMessage, Slack...)
 *
 * The site is a single-page app: every URL serves the same index.html and React
 * fills in the content in the browser. Link-preview crawlers don't run
 * JavaScript, so they would only ever see the generic index.html.
 *
 * This Netlify Edge Function runs before the page is sent and writes the right
 * <title> and Open Graph tags into the HTML for each route. Product pages read
 * their details from src/data/collectionPages.js, so there's one source of truth.
 *
 * Note: WhatsApp caches a preview per URL for a while — after changing a
 * preview, test with a fresh URL (e.g. add ?v=2).
 */
import { collectionPages } from "../../src/data/collectionPages.js";

const SITE_NAME = "Vastraani";

const DEFAULT_META = {
  title: "Vastraani — From Divinity To Design",
  description:
    "Hand-painted sarees and handcrafted ethnic wear. Wearable art, Indian heritage, modern elegance.",
  image: "/og/default.jpg",
  type: "website",
};

const formatPrice = (price) => `₹${price.toLocaleString("en-IN")}`;

const metaFor = (pathname) => {
  const slug = pathname.match(/^\/collections\/([^/]+)\/?$/)?.[1];
  const product = slug && collectionPages[slug];
  if (!product) return DEFAULT_META;

  return {
    title: `${product.name} — ${product.category} | ${SITE_NAME}`,
    description: `${formatPrice(product.price)} · ${product.shortDescription}`,
    image: product.ogImage ?? DEFAULT_META.image,
    type: "product",
    price: product.price,
  };
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export default async (request, context) => {
  const response = await context.next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;

  const url = new URL(request.url);
  const meta = metaFor(url.pathname);
  const pageUrl = `${url.origin}${url.pathname}`;
  const imageUrl = new URL(meta.image, url.origin).href;

  const tags = [
    ["name", "description", meta.description],
    ["property", "og:site_name", SITE_NAME],
    ["property", "og:type", meta.type],
    ["property", "og:title", meta.title],
    ["property", "og:description", meta.description],
    ["property", "og:url", pageUrl],
    ["property", "og:image", imageUrl],
    ["property", "og:image:secure_url", imageUrl],
    ["property", "og:image:type", "image/jpeg"],
    ["property", "og:image:width", "1200"],
    ["property", "og:image:height", "630"],
    ["property", "og:image:alt", meta.title],
    ["name", "twitter:card", "summary_large_image"],
    ...(meta.price
      ? [
          ["property", "product:price:amount", meta.price],
          ["property", "product:price:currency", "INR"],
        ]
      : []),
  ]
    .map(([attr, key, value]) => `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`)
    .join("\n    ");

  const html = (await response.text())
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace("</head>", `    <link rel="canonical" href="${escapeHtml(pageUrl)}" />\n    ${tags}\n  </head>`);

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(html, { status: response.status, headers });
};

// Routes are declared in netlify.toml ([[edge_functions]]).
