import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";

const postsDirectory = path.resolve("src/content/posts");
const files = (await readdir(postsDirectory)).filter((file) => /\.mdx?$/u.test(file));
const slugs = new Set<string>();
const errors: string[] = [];

function extractScalar(frontmatter: string, key: string): string | undefined {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*(.+)$`, "mu"));
  return match?.[1]?.trim().replace(/^["']|["']$/gu, "");
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

for (const file of files) {
  const postPath = path.join(postsDirectory, file);
  const source = await readFile(postPath, "utf8");
  const frontmatter = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/u)?.[1] ?? "";
  const required = ["title", "slug", "publishedAt", "summary", "heroImage", "heroAlt", "published"];

  for (const field of required) {
    if (!new RegExp(`^${field}:\\s*\\S+`, "mu").test(frontmatter)) {
      errors.push(`${file}: brak pola ${field}`);
    }
  }

  const slug = extractScalar(frontmatter, "slug");
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(slug)) {
    errors.push(`${file}: niebezpieczny slug`);
  }
  if (slug && slugs.has(slug)) errors.push(`${file}: powtórzony slug ${slug}`);
  if (slug) slugs.add(slug);

  const kind = extractScalar(frontmatter, "kind");
  if (kind && kind !== "aktualnosc" && kind !== "wydarzenie") {
    errors.push(`${file}: nieznany kind=${kind}`);
  }

  for (const urlField of ["externalUrl", "facebookPostUrl", "instagramPostUrl"]) {
    const urlValue = extractScalar(frontmatter, urlField);
    if (urlValue && !isValidHttpUrl(urlValue)) {
      errors.push(`${file}: niepoprawny URL w ${urlField} (${urlValue})`);
    }
  }

  const heroImage = extractScalar(frontmatter, "heroImage");
  if (heroImage && !/^https?:\/\//iu.test(heroImage)) {
    const resolvedHero = path.resolve(postsDirectory, heroImage);
    try {
      await access(resolvedHero);
    } catch {
      errors.push(`${file}: brak pliku heroImage (${heroImage})`);
    }
  }

  for (const galleryMatch of frontmatter.matchAll(/^\s*-?\s*image:\s*(.+)$/gmu)) {
    const imgPath = galleryMatch[1]?.trim().replace(/^["']|["']$/gu, "");
    if (imgPath && !/^https?:\/\//iu.test(imgPath)) {
      const resolved = path.resolve(postsDirectory, imgPath);
      try {
        await access(resolved);
      } catch {
        errors.push(`${file}: brak pliku w galerii (${imgPath})`);
      }
    }
  }

  const body = source.replace(/^---[\s\S]*?---/u, "").trim();
  if (!body) errors.push(`${file}: pusta treść`);
}

if (errors.length) {
  console.error(`Walidacja treści nie powiodła się:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`Treść poprawna: ${files.length} wpisy, unikalne slugi i istniejące media.`);
