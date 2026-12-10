# Architektura

## Warstwy

- `src/pages` — statyczne trasy Astro: główna, aktualności (z filtrem), artykuł, przekierowanie wydarzenia (`/wydarzenia/[slug]/`), o nas, wsparcie, kontakt, dokumenty, 404, RSS i robots.
- `src/layouts` i `src/components/*.astro` — czyste komponenty Astro (bez Reacta).
- `src/components/TerrainMap.astro` — lekka mapa 5 grzbietów z `<Picture>` i kilkunastoma liniami vanilla JS.
- `src/content/posts` — lokalne źródło aktualności i wydarzeń (`kind: "aktualnosc" | "wydarzenie"`).
- `src/content.config.ts` — schemat Zod wymaganych pól, bezpiecznego sluga, opcjonalnych dat, linków `http(s)` oraz galerii.
- `sanity/` — gotowe schematy Sanity Studio (`post`, `siteSettings`) pod przyszłe podpięcie chmurowego CMS-a z multi-uploadem zdjęć.
- `scripts` — walidacja treści, obrazów oraz smoke test `dist` (w tym weryfikacja CSP i `rel="noopener noreferrer"`).

## Publikacja i przekierowania wydarzeń

1. Nowy wpis może być szkicem (`published: false`) — szkice są odfiltrowane przed `getStaticPaths`, RSS i sitemapą.
2. Wpisy z `featured: true` wyświetlają się jako przypięte na początku strony głównej i listy aktualności.
3. Wpisy z `kind: "wydarzenie"` trafiają dodatkowo do sekcji nadchodzących wydarzeń; po włączeniu `redirectEnabled: true` i podaniu bezpiecznego `externalUrl` budowana jest statyczna strona przekierowania `/wydarzenia/<slug>/`.

## Bezpieczeństwo

- Markdown renderowany jest przez `unified` z `rehype-sanitize` oraz własnym pluginem `rehypeExternalLinks` (`target="_blank" rel="noopener noreferrer"`).
- `astro.config.mjs` konfiguruje natywne `security.csp` z automatycznym hashowaniem skryptów SHA-256 i dozwolonym `https://cdn.sanity.io` dla obrazów.
- Linki zewnętrzne w komponentach przechodzą przez `safeExternalUrl` w `src/lib/paths.ts`.
