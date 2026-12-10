export function byNewest<T extends { data: { publishedAt: Date } }>(a: T, b: T): number {
  return b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
}

export function byEventDateAsc<
  T extends { data: { eventDate?: Date | undefined; publishedAt: Date } },
>(a: T, b: T): number {
  const dateA = a.data.eventDate ?? a.data.publishedAt;
  const dateB = b.data.eventDate ?? b.data.publishedAt;
  return dateA.getTime() - dateB.getTime();
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function getOrientation(image: {
  width: number;
  height: number;
}): "landscape" | "portrait" | "square" {
  const ratio = image.width / image.height;
  if (ratio > 1.08) return "landscape";
  if (ratio < 0.92) return "portrait";
  return "square";
}

export function readingTime(body: string): number {
  const words = body.trim().split(/\s+/u).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 190));
}

export function isPastEventDate(eventDate: Date | undefined, now: Date = new Date()): boolean {
  if (!eventDate) return false;
  return eventDate.getTime() < now.getTime();
}

export function matchesPostFilter(
  post: { kind: string; category: string; searchText: string },
  filter: { activeKind: string; activeCategory: string; query: string },
): boolean {
  const kindMatch = filter.activeKind === "all" || post.kind === filter.activeKind;
  if (!kindMatch) return false;

  const categoryMatch =
    filter.activeCategory === "all" ||
    post.category.toLowerCase() === filter.activeCategory.toLowerCase();
  if (!categoryMatch) return false;

  const needle = filter.query.trim().toLowerCase();
  if (!needle) return true;
  return post.searchText.toLowerCase().includes(needle);
}
