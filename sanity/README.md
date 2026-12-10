# Sanity CMS — konfiguracja dla Tradycji w Siodle

Ten katalog zawiera gotowe schematy panelu redakcyjnego (`Sanity Studio`) dla stowarzyszenia:
- **Aktualności i wydarzenia** (`schemaTypes/post.ts`): obsługa wpisów zwykłych oraz wydarzeń/zaproszeń (`kind: 'wydarzenie'`), masowe wgrywanie galerii zdjęć (`layout: 'grid'`), linki do Facebooka i Instagrama oraz bezpieczne przekierowania (`/wydarzenia/<slug>/`).
- **Ustawienia stowarzyszenia** (`schemaTypes/siteSettings.ts`): dane kontaktowe, linki FB/IG, dane do wsparcia.

## Jak podpiąć Sanity (krok po kroku)

1. Załóż darmowy projekt na [sanity.io/manage](https://www.sanity.io/manage) i skopiuj **Project ID** oraz nazwę datasetu (domyślnie `production`).
2. W panelu Sanity w **API → CORS origins** dodaj adres strony oraz `http://localhost:4321` (tylko odczyt, bez poświadczeń).
3. W katalogu `sanity/` uruchom instalację i wdróż panel redaktora na darmowy adres `*.sanity.studio`:
   ```bash
   cd sanity
   npm install
   SANITY_STUDIO_PROJECT_ID=twoj_id npx sanity deploy
   ```
4. Zaproś redaktorów w Sanity (**Members → Invite**, logowanie e-mailem lub Google, bez konta GitHub).
5. W repozytorium GitHub dodaj zmienną/sekret `SANITY_PROJECT_ID` (i opcjonalnie `SANITY_DATASET=production`).
6. Aby strona przebudowywała się automatycznie po kliknięciu **Publish** w Sanity:
   - wygeneruj w GitHub token PAT z uprawnieniem `Actions: write` (tylko dla tego repozytorium),
   - w Sanity (**API → Webhooks**) dodaj webhook `POST` na `https://api.github.com/repos/WLASCICIEL/TWS/dispatches` z treścią `{"event_type":"sanity-publish"}` i nagłówkiem `Authorization: Bearer <TOKEN>`.
   - w `.github/workflows/deploy-pages.yml` dopisz wyzwalacz `repository_dispatch: types: [sanity-publish]`.
7. W aplikacji Astro (`src/lib/posts.ts`) wystarczy aktywować pobieranie GROQ z `https://<PROJECT_ID>.apicdn.sanity.io/v2025-01-01/data/query/production`, kiedy `import.meta.env.SANITY_PROJECT_ID` (lub `process.env.SANITY_PROJECT_ID`) jest ustawione. Do tego czasu strona korzysta z lokalnych plików w `src/content/posts/`.
