import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const optionalDate = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.date().optional(),
);

const optionalHttpUrl = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z
    .url()
    .refine(
      (url) => /^https?:\/\//iu.test(url),
      "Dozwolone są wyłącznie adresy http:// lub https://",
    )
    .optional(),
);

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(3).max(140),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      kind: z.enum(["aktualnosc", "wydarzenie"]).default("aktualnosc"),
      publishedAt: z.coerce.date(),
      updatedAt: optionalDate,
      summary: z.string().min(20).max(360),
      heroImage: image(),
      heroAlt: z.string().min(8).max(240),
      heroCaption: z.string().max(300).optional(),
      published: z.boolean().default(false),
      featured: z.boolean().default(false),
      category: z.string().max(60).optional(),
      eventDate: optionalDate,
      eventLocation: z.string().max(160).optional(),
      externalUrl: optionalHttpUrl,
      redirectEnabled: z.boolean().default(false),
      ctaLabel: z.string().max(80).optional(),
      facebookPostUrl: optionalHttpUrl,
      instagramPostUrl: optionalHttpUrl,
      seoTitle: z.string().max(70).optional(),
      seoDescription: z.string().max(170).optional(),
      gallery: z
        .array(
          z.object({
            image: image(),
            alt: z.string().max(240).optional(),
            caption: z.string().max(300).optional(),
          }),
        )
        .default([]),
    }),
});

export const collections = { posts };
