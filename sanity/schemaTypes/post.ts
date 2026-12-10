import { defineArrayMember, defineField, defineType } from "sanity";

export const postType = defineType({
  name: "post",
  title: "Aktualności i wydarzenia",
  type: "document",
  groups: [
    { name: "content", title: "Treść", default: true },
    { name: "event", title: "Wydarzenie i przekierowanie" },
    { name: "media", title: "Galeria zdjęć" },
    { name: "seo", title: "SEO i publikacja" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Tytuł",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().min(3).max(140),
    }),
    defineField({
      name: "slug",
      title: "Adres URL (slug)",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "kind",
      title: "Typ wpisu",
      type: "string",
      group: "content",
      initialValue: "aktualnosc",
      options: {
        list: [
          { title: "Aktualność / relacja", value: "aktualnosc" },
          { title: "Wydarzenie / zaproszenie", value: "wydarzenie" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Kategoria",
      type: "string",
      group: "content",
      options: {
        list: ["Relacja", "Wydarzenie", "Komunikat", "Archiwum", "Rajd"],
      },
    }),
    defineField({
      name: "published",
      title: "Opublikowany",
      type: "boolean",
      group: "seo",
      initialValue: false,
      description: "Wyłączone = szkic (niewidoczny na stronie).",
    }),
    defineField({
      name: "featured",
      title: "Przypięty na stronie głównej",
      type: "boolean",
      group: "seo",
      initialValue: false,
    }),
    defineField({
      name: "publishedAt",
      title: "Data publikacji",
      type: "datetime",
      group: "seo",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "updatedAt",
      title: "Data aktualizacji",
      type: "datetime",
      group: "seo",
    }),
    defineField({
      name: "summary",
      title: "Krótkie streszczenie",
      type: "text",
      rows: 3,
      group: "content",
      validation: (rule) => rule.required().min(20).max(360),
    }),
    defineField({
      name: "heroImage",
      title: "Zdjęcie główne",
      type: "image",
      group: "content",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Opis zdjęcia (alt)",
          type: "string",
          validation: (rule) => rule.required().min(5).max(240),
        }),
        defineField({
          name: "caption",
          title: "Podpis (opcjonalny)",
          type: "string",
          validation: (rule) => rule.max(300),
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "body",
      title: "Treść artykułu",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({ type: "block" }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "Opis zdjęcia (alt)", type: "string" }),
            defineField({ name: "caption", title: "Podpis", type: "string" }),
            defineField({
              name: "layout",
              title: "Szerokość w treści",
              type: "string",
              initialValue: "standard",
              options: {
                list: [
                  { title: "Standardowa", value: "standard" },
                  { title: "Szeroka", value: "wide" },
                  { title: "Kompaktowa", value: "compact" },
                ],
                layout: "radio",
              },
            }),
          ],
        }),
        defineArrayMember({
          name: "callout",
          title: "Ramka / Notatka z trasy",
          type: "object",
          fields: [
            defineField({
              name: "tone",
              title: "Styl ramki",
              type: "string",
              initialValue: "info",
              options: {
                list: [
                  { title: "Informacja", value: "info" },
                  { title: "Wskazówka z trasy", value: "tip" },
                  { title: "Kontekst historyczny", value: "history" },
                ],
                layout: "radio",
              },
            }),
            defineField({ name: "title", title: "Nagłówek (opcjonalny)", type: "string" }),
            defineField({
              name: "text",
              title: "Treść",
              type: "text",
              rows: 3,
              validation: (rule) => rule.required().min(2),
            }),
          ],
          preview: {
            select: { title: "title", subtitle: "text" },
            prepare({ title, subtitle }) {
              return { title: title || "Notatka z trasy", subtitle };
            },
          },
        }),
        defineArrayMember({
          name: "ctaButton",
          title: "Przycisk / Link",
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Tekst przycisku",
              type: "string",
              validation: (rule) => rule.required().min(2).max(80),
            }),
            defineField({
              name: "url",
              title: "Adres docelowy (https://, mailto: lub /sciezka)",
              type: "string",
              validation: (rule) =>
                rule.required().custom((val) => {
                  if (!val) return "Podaj adres docelowy";
                  const trimmed = val.trim();
                  if (
                    (trimmed.startsWith("/") && !trimmed.startsWith("//")) ||
                    /^https?:\/\//iu.test(trimmed) ||
                    /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/iu.test(trimmed)
                  ) {
                    return true;
                  }
                  return "Dozwolone: https://, http://, mailto: lub ścieżka względna /...";
                }),
            }),
            defineField({
              name: "variant",
              title: "Wariant",
              type: "string",
              initialValue: "primary",
              options: {
                list: [
                  { title: "Główny (zielony)", value: "primary" },
                  { title: "Drugorzędny (jasny)", value: "secondary" },
                ],
                layout: "radio",
              },
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "url" },
          },
        }),
        defineArrayMember({
          name: "divider",
          title: "Separator sekcji",
          type: "object",
          fields: [
            defineField({
              name: "style",
              title: "Styl",
              type: "string",
              initialValue: "line",
              options: { list: [{ title: "Subtelna linia", value: "line" }] },
            }),
          ],
          preview: {
            prepare() {
              return { title: "— Separator sekcji —" };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "authorName",
      title: "Autor relacji (opcjonalny)",
      type: "string",
      group: "content",
    }),
    defineField({
      name: "trailLocation",
      title: "Miejsce / pasmo (opcjonalne)",
      type: "string",
      group: "content",
      description: "Np. „Jawornica · Beskid Mały”.",
    }),
    defineField({
      name: "trailDistance",
      title: "Dystans / czas trasy (opcjonalny)",
      type: "string",
      group: "content",
      description: "Np. „14 km · ok. 4 h”.",
    }),
    defineField({
      name: "gallery",
      title: "Galeria zdjęć (możesz wrzucić wiele plików naraz)",
      type: "array",
      group: "media",
      options: { layout: "grid" },
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Opis zdjęcia (alt, opcjonalny dla dużych galerii)",
              type: "string",
              validation: (rule) => rule.max(240),
            }),
            defineField({
              name: "caption",
              title: "Podpis (opcjonalny)",
              type: "string",
              validation: (rule) => rule.max(300),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "eventDate",
      title: "Data wydarzenia",
      type: "datetime",
      group: "event",
      hidden: ({ document }) => document?.kind !== "wydarzenie",
    }),
    defineField({
      name: "eventLocation",
      title: "Miejsce wydarzenia",
      type: "string",
      group: "event",
      hidden: ({ document }) => document?.kind !== "wydarzenie",
    }),
    defineField({
      name: "externalUrl",
      title: "Link zewnętrzny (np. wydarzenie na Facebooku / zapisy)",
      type: "url",
      group: "event",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "redirectEnabled",
      title: "Utwórz krótkie przekierowanie /wydarzenia/<slug>/",
      type: "boolean",
      group: "event",
      initialValue: false,
      description: "Jeśli włączone i podany jest Link zewnętrzny, strona przekieruje tam odwiedzającego.",
    }),
    defineField({
      name: "ctaLabel",
      title: "Tekst przycisku przekierowania",
      type: "string",
      group: "event",
      initialValue: "Zobacz wydarzenie na Facebooku",
    }),
    defineField({
      name: "facebookPostUrl",
      title: "Link do posta na Facebooku",
      type: "url",
      group: "event",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "instagramPostUrl",
      title: "Link do posta na Instagramie",
      type: "url",
      group: "event",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "seoTitle",
      title: "Tytuł SEO (opcjonalny)",
      type: "string",
      group: "seo",
      validation: (rule) => rule.max(70),
    }),
    defineField({
      name: "seoDescription",
      title: "Opis SEO (opcjonalny)",
      type: "text",
      rows: 2,
      group: "seo",
      validation: (rule) => rule.max(170),
    }),
  ],
  orderings: [
    {
      title: "Najnowsze",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      kind: "kind",
      published: "published",
      media: "heroImage",
    },
    prepare({ title, kind, published, media }) {
      const status = published ? "Opublikowany" : "Szkic";
      const kindLabel = kind === "wydarzenie" ? "Wydarzenie" : "Aktualność";
      return {
        title,
        subtitle: `${status} · ${kindLabel}`,
        media,
      };
    },
  },
});
