import { describe, expect, it } from "vitest";
import {
  byEventDateAsc,
  byNewest,
  getOrientation,
  isPastEventDate,
  matchesPostFilter,
  readingTime,
} from "./content-utils";
import { safeExternalUrl, withBase } from "./paths";
import { buildForestFloodPath } from "./forest-wave";
import { buildQrSvgModel } from "./qr";
import { rehypeExternalLinks } from "./rehype-external-links";
import {
  fetchSanityPosts,
  mapSanityPost,
  mergePosts,
  portableTextToHtml,
  portableTextToPlainText,
} from "./sanity";
import { mergeSiteSettings, SITE } from "./site";

describe("blog helpers", () => {
  it("detects image orientation from metadata", () => {
    expect(getOrientation({ width: 1600, height: 900 })).toBe("landscape");
    expect(getOrientation({ width: 900, height: 1600 })).toBe("portrait");
    expect(getOrientation({ width: 1000, height: 1000 })).toBe("square");
  });

  it("sorts the newest post first", () => {
    const a = { data: { publishedAt: new Date("2026-01-01") } };
    const b = { data: { publishedAt: new Date("2026-02-01") } };
    expect([a, b].sort(byNewest)).toEqual([b, a]);
  });

  it("sorts events chronologically by eventDate", () => {
    const a = {
      data: { publishedAt: new Date("2026-01-01"), eventDate: new Date("2026-09-10") },
    };
    const b = {
      data: { publishedAt: new Date("2026-01-02"), eventDate: new Date("2026-08-05") },
    };
    expect([a, b].sort(byEventDateAsc)).toEqual([b, a]);
  });

  it("never reports less than one minute", () => {
    expect(readingTime("Krótki komunikat.")).toBe(1);
  });

  it("accepts only http/https external URLs", () => {
    expect(safeExternalUrl("https://www.facebook.com/events/123")).toBe(
      "https://www.facebook.com/events/123",
    );
    expect(safeExternalUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeExternalUrl("data:text/html,test")).toBeUndefined();
    expect(safeExternalUrl("")).toBeUndefined();
  });

  it("normalizes paths with base", () => {
    expect(withBase("/aktualnosci/", "/TWS/")).toBe("/TWS/aktualnosci/");
    expect(withBase("aktualnosci/", "/")).toBe("/aktualnosci/");
  });

  it("adds target=_blank and rel=noopener noreferrer to external markdown links", () => {
    const firstProps: Record<string, unknown> = { href: "https://instagram.com/example" };
    const secondProps: Record<string, unknown> = { href: "/kontakt/" };
    const tree = {
      type: "root",
      children: [
        { type: "element", tagName: "a", properties: firstProps, children: [] },
        { type: "element", tagName: "a", properties: secondProps, children: [] },
      ],
    };
    rehypeExternalLinks()(tree);
    expect(firstProps.target).toBe("_blank");
    expect(firstProps.rel).toBe("noopener noreferrer");
    expect(secondProps.target).toBeUndefined();
  });

  it("generates local SVG QR path data without inline scripts or styles", () => {
    const qr = buildQrSvgModel("|PL|00102000000000000000000001|000000|Demo|||");
    expect(qr.size).toBeGreaterThan(21);
    expect(qr.path.startsWith("M")).toBe(true);
  });

  it("builds configurable objectBoundingBox ridge path across scroll progress", () => {
    const start = buildForestFloodPath(0);
    const mid = buildForestFloodPath(0.5);
    const end = buildForestFloodPath(1);
    expect(start.startsWith("M 0 1.2")).toBe(true);
    expect(start.endsWith("L 1 1.2 Z")).toBe(true);
    expect(mid).not.toBe(start);
    expect(end).not.toBe(mid);
  });
});

describe("sanity integration", () => {
  it("maps valid Sanity event document with gallery and cdn.sanity.io images", () => {
    const mapped = mapSanityPost({
      _id: "post-1",
      title: "Jesienny rajd z Sanity",
      slug: "jesienny-rajd-z-sanity",
      kind: "wydarzenie",
      published: true,
      featured: true,
      publishedAt: "2026-10-01T10:00:00.000Z",
      summary: "Wspólny wyjazd grzbietami Beskidu Małego nad Targanicami i Sułkowicami.",
      heroImage: {
        alt: "Jeźdźcy na grzbiecie",
        caption: "Poranek na Jawornicy",
        asset: {
          url: "https://cdn.sanity.io/images/le84rl8u/production/abc-1600x900.jpg",
          metadata: { dimensions: { width: 1600, height: 900 } },
        },
      },
      gallery: [
        {
          alt: "Kadr pierwszy",
          asset: {
            url: "https://cdn.sanity.io/images/le84rl8u/production/gal1-1200x800.jpg",
            metadata: { dimensions: { width: 1200, height: 800 } },
          },
        },
      ],
      eventDate: "2026-10-18T08:00:00.000Z",
      eventLocation: "Targanice",
      externalUrl: "https://www.facebook.com/events/999",
      redirectEnabled: true,
      ctaLabel: "Zapisy na Facebooku",
      body: [
        {
          _type: "block",
          style: "normal",
          children: [{ _type: "span", text: "Zapraszamy wszystkich sąsiadów.", marks: [] }],
        },
      ],
    });

    expect(mapped).not.toBeNull();
    expect(mapped?.data.slug).toBe("jesienny-rajd-z-sanity");
    expect(mapped?.data.heroImage.src).toContain(
      "https://cdn.sanity.io/images/le84rl8u/production/",
    );
    expect(mapped?.data.heroImage.src).toContain("auto=format");
    expect(mapped?.data.gallery).toHaveLength(1);
    expect(mapped?.bodyHtml).toContain("<p>Zapraszamy wszystkich sąsiadów.</p>");
  });

  it("rejects Sanity documents with non-cdn.sanity.io image URLs or invalid slugs", () => {
    const invalidImage = mapSanityPost({
      _id: "post-bad",
      title: "Zły obraz",
      slug: "zly-obraz",
      published: true,
      publishedAt: "2026-10-01T10:00:00.000Z",
      summary: "Opis o długości powyżej dwudziestu znaków dla testu.",
      heroImage: {
        alt: "Zły adres",
        asset: { url: "https://evil.example/img.jpg" },
      },
    });
    expect(invalidImage).toBeNull();
  });

  it("escapes HTML and strips unsafe javascript: links in Portable Text", () => {
    const html = portableTextToHtml([
      {
        _type: "block",
        style: "normal",
        markDefs: [{ _key: "l1", _type: "link", href: "javascript:alert(1)" }],
        children: [{ _type: "span", text: "<script>alert(1)</script>", marks: ["l1"] }],
      },
    ]);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("returns empty array cleanly on empty dataset or fetch failure", async () => {
    const emptyFetch = (async () =>
      new Response(JSON.stringify({ result: [] }), { status: 200 })) as unknown as typeof fetch;
    await expect(fetchSanityPosts(emptyFetch)).resolves.toEqual([]);

    const failingFetch = (async () => {
      throw new Error("network down");
    }) as unknown as typeof fetch;
    await expect(fetchSanityPosts(failingFetch)).resolves.toEqual([]);
  });

  it("merges local and Sanity posts with Sanity taking precedence on matching slug", () => {
    const sanityEntry = mapSanityPost({
      _id: "sanity-1",
      title: "Wersja z Sanity",
      slug: "wspolny-slug",
      published: true,
      publishedAt: "2026-10-02T10:00:00.000Z",
      summary: "Aktualna wersja z Sanity CMS o odpowiedniej długości.",
      heroImage: {
        alt: "Okładka",
        asset: { url: "https://cdn.sanity.io/images/le84rl8u/production/x-1200x800.jpg" },
      },
    })!;

    const localEntry = {
      id: "local-1",
      body: "Stara treść",
      data: {
        title: "Wersja lokalna",
        slug: "wspolny-slug",
        kind: "aktualnosc" as const,
        published: true,
        featured: false,
        publishedAt: new Date("2026-10-01T10:00:00.000Z"),
        summary: "Lokalna wersja wpisu.",
        heroImage: { src: "/local.jpg", width: 800, height: 600, format: "jpg" as const },
        heroAlt: "Lokalna okładka",
        redirectEnabled: false,
        gallery: [],
      },
    };

    const merged = mergePosts([localEntry], [sanityEntry]);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.data.title).toBe("Wersja z Sanity");
  });

  it("renders Portable Text image blocks from assetUrl or _ref and ignores empty image blocks", () => {
    const html = portableTextToHtml([
      {
        _type: "image",
        asset: null,
      },
      {
        _type: "image",
        alt: "Konie w lesie",
        caption: "Poranek na szlaku",
        assetUrl: "https://cdn.sanity.io/images/le84rl8u/production/body1-1200x800.jpg",
        assetDims: { width: 1200, height: 800 },
      },
      {
        _type: "image",
        alt: "Z referencji",
        asset: { _ref: "image-deadbeef1234-800x600-webp" },
      },
    ]);
    expect(html).toContain(
      'src="https://cdn.sanity.io/images/le84rl8u/production/body1-1200x800.jpg?auto=format&amp;fit=max&amp;w=1200"',
    );
    expect(html).toContain('alt="Konie w lesie"');
    expect(html).toContain("<figcaption>Poranek na szlaku</figcaption>");
    expect(html).toContain(
      'src="https://cdn.sanity.io/images/le84rl8u/production/deadbeef1234-800x600.webp?auto=format&amp;fit=max&amp;w=800"',
    );
  });

  it("preserves explicit category or falls back to Aktualność/Wydarzenie", () => {
    const withCat = mapSanityPost({
      _id: "p-cat",
      title: "Wyjazd testowy",
      slug: "wyjazd-testowy",
      kind: "aktualnosc",
      category: "Relacja",
      publishedAt: "2026-12-03T18:00:00.000Z",
      summary: "Opis wpisu testowego dłuższy niż dwadzieścia znaków.",
      heroImage: {
        alt: "Kokoń",
        asset: { url: "https://cdn.sanity.io/images/le84rl8u/production/a-800x600.jpg" },
      },
    });
    expect(withCat?.data.category).toBe("Relacja");

    const withoutCat = mapSanityPost({
      _id: "p-nocat",
      title: "Bez kategorii",
      slug: "bez-kategorii",
      kind: "aktualnosc",
      publishedAt: "2026-12-03T18:00:00.000Z",
      summary: "Opis wpisu bez kategorii dłuższy niż dwadzieścia znaków.",
      heroImage: {
        alt: "Okładka",
        asset: { url: "https://cdn.sanity.io/images/le84rl8u/production/b-800x600.jpg" },
      },
    });
    expect(withoutCat?.data.category).toBe("Aktualność");
  });

  it("maps Sanity gallery[] items from asset.url, assetUrl or _ref and skips null assets", () => {
    const post = mapSanityPost({
      _id: "p-gal",
      title: "Wyjazd z galerią",
      slug: "wyjazd-z-galeria",
      kind: "aktualnosc",
      publishedAt: "2026-12-03T18:00:00.000Z",
      summary: "Opis wpisu z galerią zdjęć dłuższy niż dwadzieścia znaków.",
      heroImage: {
        alt: "Kokoń",
        asset: { url: "https://cdn.sanity.io/images/le84rl8u/production/hero-800x600.jpg" },
      },
      gallery: [
        {
          alt: null,
          caption: null,
          asset: {
            url: "https://cdn.sanity.io/images/le84rl8u/production/gal1-1080x1920.jpg",
            metadata: { dimensions: { width: 1080, height: 1920 } },
          },
        },
        {
          alt: "Drugi kadr",
          caption: "Na polanie",
          asset: { _ref: "image-gal2ref123-2048x1536-jpg" },
        },
        {
          alt: "Pusty element",
          asset: null,
        },
      ],
    });

    expect(post?.data.gallery).toHaveLength(2);
    expect(post?.data.gallery[0]).toMatchObject({
      image: {
        src: "https://cdn.sanity.io/images/le84rl8u/production/gal1-1080x1920.jpg?auto=format&fit=max&w=1080",
        width: 1080,
        height: 1920,
        isRemote: true,
      },
    });
    expect(post?.data.gallery[1]).toMatchObject({
      alt: "Drugi kadr",
      caption: "Na polanie",
      image: {
        src: "https://cdn.sanity.io/images/le84rl8u/production/gal2ref123-2048x1536.jpg?auto=format&fit=max&w=2000",
        width: 2048,
        height: 1536,
        isRemote: true,
      },
    });
  });

  it("renders callout, ctaButton, divider and image layout blocks safely", () => {
    const blocks = [
      {
        _type: "image",
        alt: "Panorama",
        layout: "wide",
        assetUrl: "https://cdn.sanity.io/images/le84rl8u/production/wide-1200x800.jpg",
      },
      {
        _type: "callout",
        tone: "tip",
        title: "Uwaga na szlaku",
        text: "Po deszczu bywa ślisko.",
      },
      {
        _type: "ctaButton",
        label: "Zapisz się",
        url: "https://example.com/zapisy",
        variant: "primary",
      },
      {
        _type: "ctaButton",
        label: "Napisz",
        url: "mailto:kontakt@tradycjawsiodle.pl",
        variant: "secondary",
      },
      {
        _type: "ctaButton",
        label: "Niebezpieczny",
        url: "javascript:alert(1)",
      },
      {
        _type: "divider",
      },
    ];

    const html = portableTextToHtml(blocks);
    expect(html).toContain('class="article-figure article-figure--wide"');
    expect(html).toContain('class="article-callout article-callout--tip"');
    expect(html).toContain("Uwaga na szlaku");
    expect(html).toContain("Po deszczu bywa ślisko.");
    expect(html).toContain('href="https://example.com/zapisy"');
    expect(html).toContain('href="mailto:kontakt@tradycjawsiodle.pl"');
    expect(html).not.toContain("javascript:");
    expect(html).toContain('<hr class="article-divider" />');

    const plain = portableTextToPlainText(blocks);
    expect(plain).toContain("Uwaga na szlaku");
    expect(plain).toContain("Po deszczu bywa ślisko.");
  });

  it("filters posts by kind, category and search query and detects past events", () => {
    const post = {
      kind: "wydarzenie",
      category: "Rajd",
      searchText: "jesienny rajd beskid mały",
    };
    expect(matchesPostFilter(post, { activeKind: "all", activeCategory: "all", query: "" })).toBe(
      true,
    );
    expect(
      matchesPostFilter(post, {
        activeKind: "wydarzenie",
        activeCategory: "Rajd",
        query: "beskid",
      }),
    ).toBe(true);
    expect(
      matchesPostFilter(post, { activeKind: "aktualnosc", activeCategory: "Rajd", query: "" }),
    ).toBe(false);
    expect(
      matchesPostFilter(post, { activeKind: "all", activeCategory: "Relacja", query: "" }),
    ).toBe(false);
    expect(
      matchesPostFilter(post, { activeKind: "all", activeCategory: "all", query: "nieistniejace" }),
    ).toBe(false);

    const now = new Date("2026-12-06T12:00:00Z");
    expect(isPastEventDate(new Date("2026-12-01T10:00:00Z"), now)).toBe(true);
    expect(isPastEventDate(new Date("2026-12-20T10:00:00Z"), now)).toBe(false);
    expect(isPastEventDate(undefined, now)).toBe(false);
  });

  it("merges Sanity siteSettings field-by-field with static fallback", () => {
    const fallback = mergeSiteSettings(null);
    expect(fallback.site.name).toBe(SITE.name);

    const overridden = mergeSiteSettings({
      organizationName: "Nowa Nazwa TWS",
      email: "biuro@example.org",
      facebookUrl: "javascript:alert(1)",
    });
    expect(overridden.site.name).toBe("Nowa Nazwa TWS");
    expect(overridden.contact.email).toBe("biuro@example.org");
    expect(overridden.site.description).toBe(SITE.description);
    expect(overridden.social.facebook).toContain("https://www.facebook.com/");
  });
});
