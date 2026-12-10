import type { CollectionEntry } from "astro:content";
import { getCollection } from "astro:content";
import { byEventDateAsc } from "./content-utils";
import { safeExternalUrl } from "./paths";
import {
  buildSanityImageUrl,
  fetchSanityPosts,
  isRemoteMedia,
  mergePosts,
  type PostMedia,
  type RemoteMedia,
  type SanityPostEntry,
} from "./sanity";

export { byEventDateAsc, byNewest, formatDate, getOrientation, readingTime } from "./content-utils";
export { buildSanityImageUrl, isRemoteMedia, mergePosts, type PostMedia, type RemoteMedia };

export type LocalPost = CollectionEntry<"posts"> & { source?: "local" };
export type Post = LocalPost | SanityPostEntry;

export function isSanityPost(post: Post): post is SanityPostEntry {
  return "source" in post && post.source === "sanity";
}

export async function getPublishedPosts(): Promise<Post[]> {
  const [localPosts, sanityPosts] = await Promise.all([getCollection("posts"), fetchSanityPosts()]);
  return mergePosts(localPosts, sanityPosts);
}

export async function getFeaturedPosts(limit?: number): Promise<Post[]> {
  const featured = (await getPublishedPosts()).filter((entry) => entry.data.featured);
  return typeof limit === "number" ? featured.slice(0, limit) : featured;
}

export async function getPublishedEvents(): Promise<Post[]> {
  return (await getPublishedPosts())
    .filter((entry) => entry.data.kind === "wydarzenie")
    .sort(byEventDateAsc);
}

export async function getRedirectEvents(): Promise<Array<{ post: Post; targetUrl: string }>> {
  const events = await getPublishedPosts();
  return events.flatMap((post) => {
    if (!post.data.redirectEnabled) return [];
    const targetUrl = safeExternalUrl(post.data.externalUrl);
    return targetUrl ? [{ post, targetUrl }] : [];
  });
}
