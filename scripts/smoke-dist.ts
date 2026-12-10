import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve("dist");
const postsDir = path.resolve("src/content/posts");
const basePath = `/${(process.env.BASE_PATH ?? "/").replace(/^\/+|\/+$/gu, "")}/`.replace(
  "//",
  "/",
);

function extractScalar(frontmatter: string, key: string): string | undefined {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*(.+)$`, "mu"));
  return match?.[1]?.trim().replace(/^["']|["']$/gu, "");
}

const staticRoutes = [
  "index.html",
  "aktualnosci/index.html",
  "o-nas/index.html",
  "wsparcie/index.html",
  "kontakt/index.html",
  "dokumenty/index.html",
  "404.html",
  "rss.xml",
  "robots.txt",
];

const publishedSlugs: string[] = [];
const draftSlugs: string[] = [];
const redirectSlugs: string[] = [];

for (const file of (await readdir(postsDir)).filter((f) => /\.mdx?$/u.test(f))) {
  const source = await readFile(path.join(postsDir, file), "utf8");
  const fm = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/u)?.[1] ?? "";
  const slug = extractScalar(fm, "slug");
  const published = extractScalar(fm, "published") === "true";
  const redirectEnabled = extractScalar(fm, "redirectEnabled") === "true";
  const externalUrl = extractScalar(fm, "externalUrl");
  if (!slug) continue;
  if (published) {
    publishedSlugs.push(slug);
    if (redirectEnabled && externalUrl && /^https?:\/\//iu.test(externalUrl)) {
      redirectSlugs.push(slug);
    }
  } else {
    draftSlugs.push(slug);
  }
}

const required = [
  ...staticRoutes,
  ...publishedSlugs.map((slug) => `aktualnosci/${slug}/index.html`),
  ...redirectSlugs.map((slug) => `wydarzenia/${slug}/index.html`),
];

const errors: string[] = [];

for (const route of required) {
  try {
    await access(path.join(dist, route));
  } catch {
    errors.push(`brak trasy/pliku: ${route}`);
  }
}

for (const draft of draftSlugs) {
  try {
    await access(path.join(dist, `aktualnosci/${draft}/index.html`));
    errors.push(`szkic ${draft} jest dostępny w produkcyjnym buildzie`);
  } catch {
    /* expected */
  }
}

async function collectHtml(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const target = path.join(directory, entry.name);
      return entry.isDirectory()
        ? collectHtml(target)
        : entry.name.endsWith(".html")
          ? [target]
          : [];
    }),
  );
  return nested.flat();
}

for (const htmlFile of await collectHtml(dist)) {
  const relFile = path.relative(dist, htmlFile);
  const html = await readFile(htmlFile, "utf8");

  if (!/<meta\s+http-equiv=["']content-security-policy["']/iu.test(html)) {
    errors.push(`${relFile}: brak meta Content-Security-Policy`);
  }
  if (/\b(?:href|src)=["'](?:|#)["']/u.test(html)) {
    errors.push(`${relFile}: pusty link lub zasób`);
  }

  for (const tag of html.matchAll(/<a\b[^>]*\btarget=["']_blank["'][^>]*>/giu)) {
    const attrs = tag[0];
    const rel = attrs.match(/\brel=["']([^"']*)["']/iu)?.[1] ?? "";
    if (!/\bnoopener\b/iu.test(rel) || !/\bnoreferrer\b/iu.test(rel)) {
      errors.push(`${relFile}: link target="_blank" bez rel="noopener noreferrer"`);
    }
  }

  for (const match of html.matchAll(/\bhref=["']([^"']+)["']/gu)) {
    const href = match[1];
    if (!href || /^(?:https?:|mailto:|tel:|#|data:)/u.test(href)) continue;
    const clean = href.split(/[?#]/u)[0];
    if (!clean) continue;
    const publicPath = clean.startsWith(basePath)
      ? clean.slice(basePath.length)
      : clean.replace(/^\/+/, "");
    const candidate = clean.startsWith("/")
      ? path.join(dist, publicPath)
      : path.resolve(path.dirname(htmlFile), clean);
    const targets = path.extname(candidate)
      ? [candidate]
      : [candidate, path.join(candidate, "index.html")];
    let exists = false;
    for (const target of targets) {
      try {
        await access(target);
        exists = true;
        break;
      } catch {
        /* continue */
      }
    }
    if (!exists) errors.push(`${relFile}: uszkodzony link ${href}`);
  }
}

if (errors.length) {
  console.error(`Smoke test nie powiódł się:\n- ${[...new Set(errors)].join("\n- ")}`);
  process.exit(1);
}
console.log(
  `Smoke test poprawny: ${required.length} tras/plików (w tym ${publishedSlugs.length} wpisów, ${redirectSlugs.length} przekierowań), ${draftSlugs.length} szkic(ów) wykluczonych, CSP i linki zweryfikowane.`,
);
