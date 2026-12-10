import type { APIRoute } from "astro";
import { withBase } from "../lib/paths";
import { isIndexingAllowed } from "../lib/site";

export const GET: APIRoute = ({ site }) => {
  if (!isIndexingAllowed()) {
    return new Response("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const origin = site ?? new URL("http://localhost:4321");
  const sitemap = new URL(withBase("/sitemap-index.xml", import.meta.env.BASE_URL), origin);
  return new Response(`User-agent: *\nAllow: /\nSitemap: ${sitemap}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
