export function withBase(path: string, base = import.meta.env.BASE_URL): string {
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\//u, "")}`.replace(/\/+/gu, "/");
}

export function absoluteUrl(path: string, site: URL, base = import.meta.env.BASE_URL): URL {
  return new URL(withBase(path, base), site);
}

export function safeExternalUrl(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}
