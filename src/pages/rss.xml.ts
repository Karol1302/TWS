import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { withBase } from "../lib/paths";
import { getPublishedPosts } from "../lib/posts";
import { getResolvedSiteConfig } from "../lib/site";

export const GET: APIRoute = async (context) => {
  const [posts, { site: SITE }] = await Promise.all([getPublishedPosts(), getResolvedSiteConfig()]);
  const base = import.meta.env.BASE_URL;
  const origin = context.site ?? new URL("http://localhost:4321");
  return rss({
    title: `${SITE.name} — aktualności`,
    description: SITE.description,
    site: new URL(base, origin),
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.publishedAt,
      link: withBase(`/aktualnosci/${post.data.slug}/`, base),
    })),
  });
};
