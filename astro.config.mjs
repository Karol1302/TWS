import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import rehypeSanitize from "rehype-sanitize";
import { rehypeExternalLinks } from "./src/lib/rehype-external-links";

const site = process.env.SITE_URL ?? "http://localhost:4321";
const base = process.env.BASE_PATH ?? "/";

export default defineConfig({
  site,
  base,
  output: "static",
  trailingSlash: "always",
  integrations: [sitemap()],
  markdown: {
    processor: unified({ rehypePlugins: [rehypeSanitize, rehypeExternalLinks] }),
    syntaxHighlight: "prism",
  },
  image: {
    responsiveStyles: true,
    domains: ["cdn.sanity.io"],
  },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "form-action 'self'",
        "img-src 'self' data: https://cdn.sanity.io",
        "connect-src 'self'",
      ],
    },
  },
  vite: {
    ssr: {
      external: ["picomatch", "tinyglobby"],
    },
    build: {
      assetsInlineLimit: 0,
      cssMinify: "lightningcss",
    },
  },
});
