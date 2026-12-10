import type { ImageMetadata } from "astro";
import { byNewest } from "./content-utils";
import { safeExternalUrl } from "./paths";

export type RemoteMedia = {
  src: string;
  width: number;
  height: number;
  isRemote: true;
};

export type PostMedia = ImageMetadata | RemoteMedia;

export function isRemoteMedia(media: PostMedia): media is RemoteMedia {
  return "isRemote" in media && media.isRemote === true;
}

export interface SanityImageAsset {
  _ref?: string | null;
  url?: string | null;
  metadata?: {
    dimensions?: {
      width?: number | null;
      height?: number | null;
    } | null;
  } | null;
}

export interface SanityImageValue {
  alt?: string | null;
  caption?: string | null;
  layout?: string | null;
  tone?: string | null;
  title?: string | null;
  text?: string | null;
  label?: string | null;
  url?: string | null;
  variant?: string | null;
  asset?: SanityImageAsset | null;
  assetUrl?: string | null;
  assetDims?: {
    width?: number | null;
    height?: number | null;
  } | null;
}

export interface SanityPortableSpan {
  _type?: string;
  text?: string;
  marks?: string[];
}

export interface SanityMarkDef {
  _key?: string;
  _type?: string;
  href?: string;
}

export interface SanityPortableBlock {
  _type?: string;
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  children?: SanityPortableSpan[];
  markDefs?: SanityMarkDef[];
  alt?: string | null;
  caption?: string | null;
  layout?: string | null;
  tone?: string | null;
  title?: string | null;
  text?: string | null;
  label?: string | null;
  url?: string | null;
  variant?: string | null;
  asset?: SanityImageAsset | null;
  assetUrl?: string | null;
  assetDims?: {
    width?: number | null;
    height?: number | null;
  } | null;
}

export interface SanityPostDocument {
  _id: string;
  title?: string | null;
  slug?: string | null;
  kind?: string | null;
  category?: string | null;
  published?: boolean | null;
  featured?: boolean | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  summary?: string | null;
  heroImage?: SanityImageValue | null;
  body?: SanityPortableBlock[] | null;
  gallery?: SanityImageValue[] | null;
  eventDate?: string | null;
  eventLocation?: string | null;
  externalUrl?: string | null;
  redirectEnabled?: boolean | null;
  ctaLabel?: string | null;
  facebookPostUrl?: string | null;
  instagramPostUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  authorName?: string | null;
  trailLocation?: string | null;
  trailDistance?: string | null;
}

export interface SanityPostEntry {
  id: string;
  source: "sanity";
  body: string;
  bodyHtml: string;
  data: {
    title: string;
    slug: string;
    kind: "aktualnosc" | "wydarzenie";
    publishedAt: Date;
    updatedAt?: Date | undefined;
    summary: string;
    heroImage: RemoteMedia;
    heroAlt: string;
    heroCaption?: string | undefined;
    published: boolean;
    featured: boolean;
    category?: string | undefined;
    eventDate?: Date | undefined;
    eventLocation?: string | undefined;
    externalUrl?: string | undefined;
    redirectEnabled: boolean;
    ctaLabel?: string | undefined;
    facebookPostUrl?: string | undefined;
    instagramPostUrl?: string | undefined;
    seoTitle?: string | undefined;
    seoDescription?: string | undefined;
    authorName?: string | undefined;
    trailLocation?: string | undefined;
    trailDistance?: string | undefined;
    gallery: Array<{
      image: RemoteMedia;
      alt?: string | undefined;
      caption?: string | undefined;
    }>;
  };
}

const DEFAULT_PROJECT_ID = "le84rl8u";
const DEFAULT_DATASET = "production";
const SANITY_API_VERSION = "v2025-01-01";
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

export const SANITY_POSTS_QUERY = `*[_type == "post" && !(_id in path("drafts.**"))] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  kind,
  category,
  published,
  featured,
  publishedAt,
  updatedAt,
  summary,
  heroImage {
    alt,
    caption,
    asset->{ url, metadata { dimensions { width, height } } }
  },
  body[] {
    ...,
    _type == "image" => {
      ...,
      "assetUrl": asset->url,
      "assetDims": asset->metadata.dimensions
    }
  },
  gallery[] {
    alt,
    caption,
    asset->{ url, metadata { dimensions { width, height } } },
    "assetUrl": asset->url,
    "assetDims": asset->metadata.dimensions
  },
  eventDate,
  eventLocation,
  externalUrl,
  redirectEnabled,
  ctaLabel,
  facebookPostUrl,
  instagramPostUrl,
  seoTitle,
  seoDescription,
  authorName,
  trailLocation,
  trailDistance
}`;

export interface SanitySiteSettings {
  organizationName?: string | null;
  description?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  supportRecipient?: string | null;
  supportAccount?: string | null;
  supportTransferTitle?: string | null;
}

export const SANITY_SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0]{
  organizationName,
  description,
  email,
  phone,
  address,
  facebookUrl,
  instagramUrl,
  supportRecipient,
  supportAccount,
  supportTransferTitle
}`;

export function getSanityConfig(): { projectId: string; dataset: string } {
  const envMeta =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
      : {};
  const projectId = (
    envMeta.SANITY_PROJECT_ID ??
    process.env.SANITY_PROJECT_ID ??
    DEFAULT_PROJECT_ID
  ).trim();
  const dataset = (envMeta.SANITY_DATASET ?? process.env.SANITY_DATASET ?? DEFAULT_DATASET).trim();
  return {
    projectId: projectId || DEFAULT_PROJECT_ID,
    dataset: dataset || DEFAULT_DATASET,
  };
}

export function sanitizeSanityImageUrl(rawUrl: string | null | undefined): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:" || parsed.hostname !== "cdn.sanity.io") {
      return undefined;
    }
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return undefined;
  }
}

export function buildSanityImageUrl(
  baseUrl: string,
  options?: { width?: number; height?: number; fit?: "max" | "crop" },
): string {
  const safeBase = sanitizeSanityImageUrl(baseUrl);
  if (!safeBase) return "";
  const url = new URL(safeBase);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", options?.fit ?? "max");
  if (options?.width) url.searchParams.set("w", String(Math.round(options.width)));
  if (options?.height) url.searchParams.set("h", String(Math.round(options.height)));
  return url.toString();
}

function parseSanityAssetRef(
  ref: string | null | undefined,
): { url: string; width: number; height: number } | undefined {
  if (!ref) return undefined;
  const match = ref.trim().match(/^image-([a-zA-Z0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/u);
  if (!match) return undefined;
  const [, id, w, h, ext] = match;
  const { projectId, dataset } = getSanityConfig();
  return {
    url: `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${w}x${h}.${ext}`,
    width: Number(w) || 1600,
    height: Number(h) || 1067,
  };
}

function toRemoteMedia(img: SanityImageValue | null | undefined): RemoteMedia | undefined {
  const fromRef = parseSanityAssetRef(img?.asset?._ref);
  const cleanUrl = sanitizeSanityImageUrl(img?.asset?.url ?? img?.assetUrl ?? fromRef?.url);
  if (!cleanUrl) return undefined;
  const width =
    Number(img?.asset?.metadata?.dimensions?.width ?? img?.assetDims?.width ?? fromRef?.width) ||
    1600;
  const height =
    Number(img?.asset?.metadata?.dimensions?.height ?? img?.assetDims?.height ?? fromRef?.height) ||
    1067;
  return {
    src: buildSanityImageUrl(cleanUrl, { width: Math.min(2000, width) }),
    width,
    height,
    isRemote: true,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;")
    .replace(/"/gu, "&quot;")
    .replace(/'/gu, "&#39;");
}

function safeHref(rawHref: string | undefined): string | undefined {
  if (!rawHref) return undefined;
  const trimmed = rawHref.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/iu.test(trimmed)) return trimmed;
  return safeExternalUrl(trimmed);
}

function renderSpan(span: SanityPortableSpan, markDefs: SanityMarkDef[]): string {
  let html = escapeHtml(span.text ?? "");
  const marks = span.marks ?? [];
  for (const mark of marks) {
    if (mark === "strong") {
      html = `<strong>${html}</strong>`;
    } else if (mark === "em") {
      html = `<em>${html}</em>`;
    } else if (mark === "code") {
      html = `<code>${html}</code>`;
    } else {
      const def = markDefs.find((d) => d._key === mark);
      const href = def?._type === "link" ? safeHref(def.href) : undefined;
      if (href) {
        const isExternal = /^https?:\/\//iu.test(href);
        const relAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
        html = `<a href="${escapeHtml(href)}"${relAttr}>${html}</a>`;
      }
    }
  }
  return html;
}

export function portableTextToPlainText(blocks: SanityPortableBlock[] | null | undefined): string {
  if (!Array.isArray(blocks)) return "";
  return blocks
    .map((b) => {
      if (b?._type === "block" && Array.isArray(b.children)) {
        return b.children.map((c) => c.text ?? "").join("");
      }
      if (b?._type === "callout") {
        return [b.title?.trim(), b.text?.trim()].filter(Boolean).join(" ");
      }
      return "";
    })
    .filter(Boolean)
    .join("\n")
    .trim();
}

export function portableTextToHtml(blocks: SanityPortableBlock[] | null | undefined): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return "";
  const out: string[] = [];
  let activeList: "ul" | "ol" | null = null;

  const closeList = () => {
    if (activeList) {
      out.push(`</${activeList}>`);
      activeList = null;
    }
  };

  for (const block of blocks) {
    if (!block) continue;

    if (block._type === "image") {
      closeList();
      const media = toRemoteMedia(block);
      if (media) {
        const alt = escapeHtml(block.alt?.trim() ?? "");
        const caption = block.caption?.trim()
          ? `<figcaption>${escapeHtml(block.caption.trim())}</figcaption>`
          : "";
        const layout =
          block.layout === "wide" || block.layout === "compact" ? block.layout : "standard";
        out.push(
          `<figure class="article-figure article-figure--${layout}"><img src="${escapeHtml(media.src)}" alt="${alt}" width="${media.width}" height="${media.height}" loading="lazy" decoding="async" />${caption}</figure>`,
        );
      }
      continue;
    }

    if (block._type === "callout") {
      closeList();
      const text = block.text?.trim();
      if (text) {
        const tone = block.tone === "tip" || block.tone === "history" ? block.tone : "info";
        const titleHtml = block.title?.trim()
          ? `<p class="article-callout__title">${escapeHtml(block.title.trim())}</p>`
          : "";
        out.push(
          `<aside class="article-callout article-callout--${tone}">${titleHtml}<p class="article-callout__text">${escapeHtml(text)}</p></aside>`,
        );
      }
      continue;
    }

    if (block._type === "ctaButton") {
      closeList();
      const label = block.label?.trim();
      const href = safeHref(block.url ?? undefined);
      if (label && href) {
        const variant = block.variant === "secondary" ? "secondary" : "primary";
        const isExternal = /^https?:\/\//iu.test(href);
        const relAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
        out.push(
          `<p class="article-cta"><a class="button-link article-cta__btn article-cta__btn--${variant}" href="${escapeHtml(href)}"${relAttr}>${escapeHtml(label)}</a></p>`,
        );
      }
      continue;
    }

    if (block._type === "divider") {
      closeList();
      out.push('<hr class="article-divider" />');
      continue;
    }

    if (block._type !== "block") continue;
    const markDefs = Array.isArray(block.markDefs) ? block.markDefs : [];
    const inner = (block.children ?? []).map((span) => renderSpan(span, markDefs)).join("");
    if (!inner.trim()) continue;

    if (block.listItem === "bullet" || block.listItem === "number") {
      const tag = block.listItem === "number" ? "ol" : "ul";
      if (activeList !== tag) {
        closeList();
        out.push(`<${tag}>`);
        activeList = tag;
      }
      out.push(`<li>${inner}</li>`);
      continue;
    }

    closeList();
    const style = block.style ?? "normal";
    if (style === "h2" || style === "h3" || style === "h4") {
      out.push(`<${style}>${inner}</${style}>`);
    } else if (style === "blockquote") {
      out.push(`<blockquote><p>${inner}</p></blockquote>`);
    } else {
      out.push(`<p>${inner}</p>`);
    }
  }

  closeList();
  return out.join("\n");
}

function parseOptionalDate(raw: string | null | undefined): Date | undefined {
  if (!raw) return undefined;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function mapSanityPost(doc: SanityPostDocument): SanityPostEntry | null {
  const title = doc.title?.trim();
  const slug = doc.slug?.trim();
  const summary = doc.summary?.trim();
  const publishedAt = parseOptionalDate(doc.publishedAt);
  const heroMedia = toRemoteMedia(doc.heroImage);

  if (
    !doc._id ||
    !title ||
    !slug ||
    !SLUG_RE.test(slug) ||
    !summary ||
    !publishedAt ||
    !heroMedia
  ) {
    return null;
  }

  const kind = doc.kind === "wydarzenie" ? "wydarzenie" : "aktualnosc";
  const heroAlt = doc.heroImage?.alt?.trim() || title;
  const gallery = (doc.gallery ?? [])
    .map((item) => {
      const media = toRemoteMedia(item);
      if (!media) return null;
      return {
        image: media,
        alt: item.alt?.trim() || undefined,
        caption: item.caption?.trim() || undefined,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const plainBody = portableTextToPlainText(doc.body) || summary;
  const bodyHtml = portableTextToHtml(doc.body) || `<p>${escapeHtml(summary)}</p>`;

  return {
    id: doc._id,
    source: "sanity",
    body: plainBody,
    bodyHtml,
    data: {
      title,
      slug,
      kind,
      publishedAt,
      updatedAt: parseOptionalDate(doc.updatedAt),
      summary,
      heroImage: heroMedia,
      heroAlt,
      heroCaption: doc.heroImage?.caption?.trim() || undefined,
      published: true,
      featured: Boolean(doc.featured),
      category: doc.category?.trim() || (kind === "wydarzenie" ? "Wydarzenie" : "Aktualność"),
      eventDate: parseOptionalDate(doc.eventDate),
      eventLocation: doc.eventLocation?.trim() || undefined,
      externalUrl: safeExternalUrl(doc.externalUrl ?? undefined),
      redirectEnabled: Boolean(doc.redirectEnabled),
      ctaLabel: doc.ctaLabel?.trim() || undefined,
      facebookPostUrl: safeExternalUrl(doc.facebookPostUrl ?? undefined),
      instagramPostUrl: safeExternalUrl(doc.instagramPostUrl ?? undefined),
      seoTitle: doc.seoTitle?.trim() || undefined,
      seoDescription: doc.seoDescription?.trim() || undefined,
      authorName: doc.authorName?.trim() || undefined,
      trailLocation: doc.trailLocation?.trim() || undefined,
      trailDistance: doc.trailDistance?.trim() || undefined,
      gallery,
    },
  };
}

export function mergePosts<
  L extends { data: { published: boolean; slug: string; publishedAt: Date } },
>(localPosts: L[], sanityPosts: SanityPostEntry[]): Array<L | SanityPostEntry> {
  const bySlug = new Map<string, L | SanityPostEntry>();
  for (const post of localPosts) {
    if (post.data.published) {
      bySlug.set(post.data.slug, post);
    }
  }
  for (const post of sanityPosts) {
    if (post.data.published) {
      bySlug.set(post.data.slug, post);
    }
  }
  return Array.from(bySlug.values()).sort(byNewest);
}

export async function fetchSanityPosts(fetcher: typeof fetch = fetch): Promise<SanityPostEntry[]> {
  const { projectId, dataset } = getSanityConfig();
  if (!projectId) return [];

  const endpoint = new URL(
    `https://${projectId}.apicdn.sanity.io/${SANITY_API_VERSION}/data/query/${encodeURIComponent(dataset)}`,
  );
  endpoint.searchParams.set("query", SANITY_POSTS_QUERY);

  try {
    const response = await fetcher(endpoint.toString(), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.warn(`[sanity] Odpowiedź HTTP ${response.status} z ${endpoint.hostname}`);
      return [];
    }
    const payload = (await response.json()) as { result?: SanityPostDocument[] };
    if (!Array.isArray(payload?.result)) return [];
    return payload.result
      .map((doc) => mapSanityPost(doc))
      .filter((entry): entry is SanityPostEntry => entry !== null);
  } catch (error) {
    console.warn("[sanity] Nie udało się pobrać wpisów (używam lokalnych):", error);
    return [];
  }
}

let cachedSiteSettingsPromise: Promise<SanitySiteSettings | null> | null = null;

export async function fetchSanitySiteSettings(
  fetcher: typeof fetch = fetch,
  bypassCache = false,
): Promise<SanitySiteSettings | null> {
  if (!bypassCache && cachedSiteSettingsPromise) {
    return cachedSiteSettingsPromise;
  }

  const run = async (): Promise<SanitySiteSettings | null> => {
    const { projectId, dataset } = getSanityConfig();
    if (!projectId) return null;

    const endpoint = new URL(
      `https://${projectId}.apicdn.sanity.io/${SANITY_API_VERSION}/data/query/${encodeURIComponent(dataset)}`,
    );
    endpoint.searchParams.set("query", SANITY_SITE_SETTINGS_QUERY);

    try {
      const response = await fetcher(endpoint.toString(), {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return null;
      const payload = (await response.json()) as { result?: SanitySiteSettings | null };
      return payload?.result ?? null;
    } catch {
      return null;
    }
  };

  if (bypassCache) return run();
  cachedSiteSettingsPromise = run();
  return cachedSiteSettingsPromise;
}
