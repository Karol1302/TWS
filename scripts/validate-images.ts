import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const directory = path.resolve("src/assets/posts");
const maxBytes = 8 * 1024 * 1024;
const maxEdge = 6000;
const allowed = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const files = (await readdir(directory)).filter((file) =>
  allowed.has(path.extname(file).toLowerCase()),
);
const errors: string[] = [];

for (const file of files) {
  const absolute = path.join(directory, file);
  const info = await stat(absolute);
  if (info.size > maxBytes)
    errors.push(`${file}: ${(info.size / 1024 / 1024).toFixed(1)} MB; limit to 8 MB`);
  try {
    const metadata = await sharp(absolute).metadata();
    if (!metadata.width || !metadata.height) errors.push(`${file}: nie można odczytać wymiarów`);
    else if (Math.max(metadata.width, metadata.height) > maxEdge)
      errors.push(`${file}: ${metadata.width}×${metadata.height}px; maksymalna krawędź to 6000px`);
  } catch (error) {
    errors.push(`${file}: uszkodzony lub nieobsługiwany obraz (${String(error)})`);
  }
}

if (errors.length) {
  console.error(`Walidacja obrazów nie powiodła się:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`Obrazy poprawne: ${files.length} pliki; limit 8 MB / 6000 px.`);
